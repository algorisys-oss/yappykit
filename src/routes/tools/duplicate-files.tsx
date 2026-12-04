import { createEffect, createMemo, createSignal, For, on, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import FolderPicker from '../../components/FolderPicker';
import { Gate } from '../../components/GenerateTool';
import { downloadText, secondaryButton } from '../../components/ScanTool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { Picked, Walked } from '../../lib/folder-drop';
import type { FileHashMessage, FileHashRequest } from '@core/crypto/file-hash.worker';
import { duplicateGroups, sizeCandidates, type Duplicates } from '@core/files/duplicates';
import { formatBytes } from '@core/files/sizes';
import { Preview } from '../previews/duplicate-files';
import copy from '../../catalogue/duplicate-files/copy';

const n = (v: number) => v.toLocaleString('en');
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;

type Row = { path: string; size: number; hash: string };

/**
 * Duplicate File Finder (English only; see src/catalogue). Files that share a
 * size are hashed one at a time by the File Hash Checker's worker
 * (core/crypto/file-hash.worker), so only candidates are ever read, and only
 * on this device.
 */
export default function Tool() {
  useSeo('duplicate-files', copy);
  // Keyed by path, so picking the same folder twice does not make every file its own duplicate.
  const [picked, setPicked] = createSignal<Map<string, Picked>>(new Map());
  const [notes, setNotes] = createSignal<string[]>([]);
  const [progress, setProgress] = createSignal<{ done: number; total: number } | null>(null);
  const [result, setResult] = createSignal<(Duplicates<Row> & { skipped: number; empty: number }) | null>(null);

  // A file's hash never changes while the page holds it, so adding a folder hashes only the new candidates.
  const known = new WeakMap<File, string>();
  let worker: Worker | null = null;
  let run = 0;
  const stop = () => {
    worker?.terminate();
    worker = null;
  };
  onCleanup(stop);

  function hashOne(w: Worker, file: File, onFraction: (f: number) => void): Promise<string | null> {
    return new Promise((resolve) => {
      w.onmessage = (e: MessageEvent<FileHashMessage>) => {
        const m = e.data;
        if (m.type === 'progress') onFraction(m.fraction);
        else resolve(m.type === 'done' ? (m.results['SHA-256'] ?? null) : null);
      };
      w.onerror = () => resolve(null);
      w.postMessage({ file, algorithms: ['SHA-256'] } satisfies FileHashRequest);
    });
  }

  async function find(all: Picked[]) {
    const id = ++run;
    stop();
    setResult(null);
    const c = sizeCandidates(all.map((p) => ({ path: p.path, size: p.file.size, file: p.file })));
    const rows: Row[] = [];
    let skipped = 0;
    let done = 0;
    setProgress(c.toHash ? { done: 0, total: c.bytesToHash } : null);
    for (const group of c.groups) {
      for (const e of group) {
        let hash = known.get(e.file);
        if (hash === undefined) {
          worker ??= new Worker(new URL('../../core/crypto/file-hash.worker.ts', import.meta.url), { type: 'module' });
          const got = await hashOne(worker, e.file, (f) => id === run && setProgress({ done: done + f * e.size, total: c.bytesToHash }));
          if (id !== run) return;
          if (got === null) skipped++;
          else known.set(e.file, (hash = got));
        }
        done += e.size;
        if (hash !== undefined) rows.push({ path: e.path, size: e.size, hash });
      }
    }
    if (id !== run) return;
    stop();
    setProgress(null);
    setResult({ ...duplicateGroups(rows), skipped, empty: c.empty });
  }

  createEffect(
    on(picked, (map) => {
      if (map.size) void find([...map.values()]);
    }),
  );

  function add(w: Walked) {
    const next = new Map(picked());
    for (const p of w.picked) next.set(p.path, p);
    setPicked(next);
    const out: string[] = [];
    if (w.truncated) out.push(`Only the first ${plural(w.picked.length, 'file', 'files')} were taken. Check a smaller folder for a full answer.`);
    if (w.unreadable) out.push(`${plural(w.unreadable, 'file', 'files')} could not be opened by the browser and were left out.`);
    setNotes(out);
  }

  function clear() {
    run++;
    stop();
    setPicked(new Map());
    setNotes([]);
    setProgress(null);
    setResult(null);
  }

  const csv = createMemo(() => {
    const r = result();
    if (!r) return '';
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = ['set,path,bytes,sha256'];
    r.groups.forEach((g, i) => g.files.forEach((f) => lines.push([i + 1, q(f.path), f.size, f.hash].join(','))));
    return lines.join('\n') + '\n';
  });

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="duplicate-files" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="duplicate-files">
        <div class="mt-8 space-y-6">
          <FolderPicker id="duplicate-files" onPicked={add} />

          <For each={notes()}>{(t) => <p class="rounded border border-border bg-surface p-3 text-sm text-fg">{t}</p>}</For>

          <Show when={picked().size > 0}>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="text-sm text-muted">{plural(picked().size, 'file', 'files')} to check.</p>
              <button type="button" class={secondaryButton} onClick={clear}>
                Clear
              </button>
            </div>
          </Show>

          <Show when={progress()}>
            {(p) => (
              <div>
                <div
                  class="h-2 overflow-hidden rounded bg-surface"
                  role="progressbar"
                  aria-label="Comparing files"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((p().done / p().total) * 100)}
                >
                  <div class="h-full bg-accent transition-[width]" style={{ width: `${(p().done / p().total) * 100}%` }} />
                </div>
                <p class="mt-1 text-xs text-muted" role="status">
                  Reading files that share a size… {formatBytes(p().done)} of {formatBytes(p().total)}
                </p>
              </div>
            )}
          </Show>

          <Show when={result()}>
            {(r) => (
              <section class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <p class="text-lg font-semibold text-fg" role="status">
                    {r().groups.length
                      ? `${plural(r().groups.length, 'set', 'sets')} of identical files · ${formatBytes(r().wasted)} in extra copies`
                      : 'No identical files.'}
                  </p>
                  <Show when={r().groups.length}>
                    <button type="button" class={secondaryButton} onClick={() => downloadText(csv(), 'duplicate-files.csv')}>
                      Download CSV
                    </button>
                  </Show>
                </div>
                <Show when={r().empty > 1}>
                  <p class="text-sm text-muted">{plural(r().empty, 'empty file was', 'empty files were')} set aside: they are all alike and take no space.</p>
                </Show>
                <Show when={r().skipped}>
                  <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                    {plural(r().skipped, 'file', 'files')} could not be read, usually because it is too big for this browser's memory. They are left out of the
                    answer.
                  </p>
                </Show>
                <For each={r().groups}>
                  {(g, i) => (
                    <div class="rounded border border-border p-3">
                      <p class="mb-2 text-sm font-medium text-fg">
                        Set {i() + 1}: {plural(g.files.length, 'copy', 'copies')} of {formatBytes(g.size)}
                        <span class="ms-2 font-mono text-xs text-muted">SHA-256 {g.hash.slice(0, 12)}…</span>
                      </p>
                      <ul class="m-0 list-none space-y-1 p-0 text-sm">
                        <For each={g.files}>{(f) => <li class="break-all">{f.path}</li>}</For>
                      </ul>
                    </div>
                  )}
                </For>
                <Show when={r().groups.length}>
                  <p class="text-xs text-muted">
                    A web page cannot delete or move files on your disk. Use this list in your file manager, and keep one copy of each set.
                  </p>
                </Show>
              </section>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="duplicate-files" copy={copy} />
    </main>
  );
}
