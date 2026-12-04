import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import FolderPicker from '../../components/FolderPicker';
import { secondaryButton } from '../../components/ScanTool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { Walked } from '../../lib/folder-drop';
import { buildTree, formatBytes, summarize, type FileEntry, type FolderNode } from '@core/files/sizes';
import { Preview } from '../previews/file-size-analyzer';
import copy from '../../catalogue/file-size-analyzer/copy';

const n = (v: number) => v.toLocaleString('en');
const files = (v: number) => `${n(v)} ${v === 1 ? 'file' : 'files'}`;
const pct = (share: number) => (share >= 0.001 ? `${(share * 100).toFixed(1)}%` : '<0.1%');
/** A folder lists this many of its own files before "and N more". */
const ITEMS_SHOWN = 50;

/**
 * File Size Analyzer (English only; see src/catalogue). Also serves the Folder
 * Overview catalogue row: both are "drop a folder, see what is in it and how big".
 * Only names and sizes are read, so nothing needs a worker.
 */
export default function Tool() {
  useSeo('file-size-analyzer', copy);
  // Keyed by path, so picking the same folder twice does not count it twice.
  const [entries, setEntries] = createSignal<Map<string, FileEntry>>(new Map());
  const [notes, setNotes] = createSignal<string[]>([]);

  function add(w: Walked) {
    const next = new Map(entries());
    for (const p of w.picked) next.set(p.path, { path: p.path, size: p.file.size });
    setEntries(next);
    const out: string[] = [];
    if (w.truncated) out.push(`Only the first ${n(w.picked.length)} files were listed. Look at a smaller folder for a full count.`);
    if (w.unreadable) out.push(`${files(w.unreadable)} could not be opened by the browser and are not counted.`);
    setNotes(out);
  }

  const list = createMemo(() => [...entries().values()]);
  const summary = createMemo(() => summarize(list(), 20));
  const tree = createMemo(() => buildTree(list()));

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="file-size-analyzer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <FolderPicker id="file-size-analyzer" onPicked={add} />

        <For each={notes()}>{(t) => <p class="rounded border border-border bg-surface p-3 text-sm text-fg">{t}</p>}</For>

        <Show when={summary().files > 0}>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-lg font-semibold text-fg" role="status">
              {files(summary().files)} · {formatBytes(summary().bytes)}
            </p>
            <button
              type="button"
              class={secondaryButton}
              onClick={() => {
                setEntries(new Map());
                setNotes([]);
              }}
            >
              Clear
            </button>
          </div>

          <section>
            <h2 class="mb-2 text-base font-semibold">By type</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-left text-xs text-muted">
                    <th class="py-1 font-medium">Type</th>
                    <th class="py-1 text-right font-medium">Files</th>
                    <th class="py-1 text-right font-medium">Size</th>
                    <th class="w-1/3 py-1 ps-3 font-medium">Share</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={summary().byType.slice(0, 30)}>
                    {(t) => (
                      <tr class="border-t border-border">
                        <td class="py-1.5 font-mono">{t.ext ? `.${t.ext}` : 'no extension'}</td>
                        <td class="py-1.5 text-right tabular-nums">{n(t.files)}</td>
                        <td class="py-1.5 text-right tabular-nums">{formatBytes(t.bytes)}</td>
                        <td class="py-1.5 ps-3">
                          <div class="flex items-center gap-2">
                            <div class="h-2 flex-1 overflow-hidden rounded bg-surface" aria-hidden="true">
                              <div class="h-full bg-accent" style={{ width: `${t.share * 100}%` }} />
                            </div>
                            <span class="w-12 text-right text-xs tabular-nums text-muted">{pct(t.share)}</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
            <Show when={summary().byType.length > 30}>
              <p class="mt-1 text-xs text-muted">and {n(summary().byType.length - 30)} more types, each smaller than these.</p>
            </Show>
          </section>

          <section>
            <h2 class="mb-2 text-base font-semibold">Largest files</h2>
            <ol class="m-0 list-none space-y-1 p-0 text-sm">
              <For each={summary().largest}>
                {(e) => (
                  <li class="flex justify-between gap-3 border-t border-border py-1.5">
                    <span class="min-w-0 break-all">{e.path}</span>
                    <span class="shrink-0 tabular-nums">{formatBytes(e.size)}</span>
                  </li>
                )}
              </For>
            </ol>
          </section>

          <section>
            <h2 class="mb-2 text-base font-semibold">Folders</h2>
            <p class="mb-2 text-xs text-muted">Biggest first. Each folder's count and size include everything inside it.</p>
            <Folder node={tree()} depth={0} />
          </section>
        </Show>
      </div>
      <ToolContent route="file-size-analyzer" copy={copy} />
    </main>
  );
}

/** One folder: its subfolders, then its own files. Children render only once opened, so a huge tree stays fast. */
function Folder(props: { node: FolderNode; depth: number; startOpen?: boolean }) {
  const body = () => (
    <div class="space-y-1">
      <For each={props.node.folders}>
        {/* A dropped folder arrives as the one folder at the root; opening it saves a click every time. */}
        {(f) => <Folder node={f} depth={props.depth + 1} startOpen={props.depth === 0 && props.node.folders.length === 1 && !props.node.items.length} />}
      </For>
      <For each={props.node.items.slice(0, ITEMS_SHOWN)}>
        {(e) => (
          <div class="flex justify-between gap-3 ps-5 text-sm text-muted">
            <span class="min-w-0 break-all">{e.path.slice(e.path.lastIndexOf('/') + 1)}</span>
            <span class="shrink-0 tabular-nums">{formatBytes(e.size)}</span>
          </div>
        )}
      </For>
      <Show when={props.node.items.length > ITEMS_SHOWN}>
        <p class="ps-5 text-xs text-muted">and {files(props.node.items.length - ITEMS_SHOWN)} more here, each smaller than these.</p>
      </Show>
    </div>
  );
  if (props.depth === 0) return body();
  const [open, setOpen] = createSignal(!!props.startOpen);
  return (
    <details class="ps-3" open={!!props.startOpen} onToggle={(e) => setOpen(e.currentTarget.open)}>
      {/* A flex summary loses its disclosure triangle in Chrome, so the row is an inner span. */}
      <summary class="min-h-9 cursor-pointer py-1 text-sm">
        <span class="inline-flex w-[calc(100%-1.25rem)] justify-between gap-3 align-top">
          <span class="min-w-0 break-all font-medium text-fg">{props.node.name}/</span>
          <span class="shrink-0 tabular-nums text-muted">
            {files(props.node.files)} · {formatBytes(props.node.bytes)}
          </span>
        </span>
      </summary>
      <Show when={open()}>
        <div class="mt-1 border-s border-border">{body()}</div>
      </Show>
    </details>
  );
}
