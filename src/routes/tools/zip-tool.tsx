import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/zip-tool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { runOnce, workerOrNull } from '@core/workers/once';
import {
  EXTRACT_LIMIT,
  planExtractAll,
  previewKind,
  runUnzipJob,
  savedPercent,
  type ArchiveEntry,
  type ArchiveListing,
  type ExtractPlan,
  type UnzipJob,
} from '@core/archive/unzip';
import copy from '../../catalogue/zip-tool/copy';

const size = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`;
const count = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const base = (path: string) => path.slice(path.lastIndexOf('/') + 1) || 'file';

/** Rows drawn at once. A 60,000-entry archive lists fine; drawing every row would not. */
const SHOWN = 500;
/** Text previews read this much; an image is unpacked whole, up to the second limit. */
const TEXT_PREVIEW = 64 * 1024;
const IMAGE_PREVIEW = 20 * 1024 * 1024;
/** Extract-all sends entries to the worker in batches this size, so memory stays bounded. */
const BATCH_BYTES = 64 * 1024 * 1024;
const BATCH_COUNT = 200;
/** A whole archive more than this many times smaller packed than unpacked is worth a warning. */
const BOMB_RATIO = 100;

const MIME: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  avif: 'image/avif', bmp: 'image/bmp', ico: 'image/x-icon',
};

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/archive/unzip.worker.ts', import.meta.url), { type: 'module' }));
function job<T>(j: UnzipJob, signal?: AbortSignal): Promise<T> {
  return runOnce<UnzipJob, T>(makeWorker, j, { signal, fallback: (r) => runUnzipJob(r) as Promise<T> });
}

type DirPicker = () => Promise<FileSystemDirectoryHandle>;
const dirPicker = (): DirPicker | null => {
  const w = window as unknown as { showDirectoryPicker?: (o?: { mode?: string }) => Promise<FileSystemDirectoryHandle> };
  return typeof w.showDirectoryPicker === 'function' ? () => w.showDirectoryPicker!({ mode: 'readwrite' }) : null;
};

async function writeInto(root: FileSystemDirectoryHandle, path: string, bytes: Uint8Array): Promise<void> {
  const parts = path.replace(/\\/g, '/').split('/').filter(Boolean);
  let dir = root;
  for (const seg of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(seg, { create: true });
  const handle = await dir.getFileHandle(parts.at(-1)!, { create: true });
  const out = await handle.createWritable();
  await out.write(bytes as BufferSource);
  await out.close();
}

interface PreviewState {
  name: string;
  kind: 'text' | 'image';
  text?: string;
  url?: string;
  truncated?: boolean;
  error?: string;
}

/**
 * ZIP Extractor (English only; see src/catalogue). Also serves zip-browser:
 * browsing and extracting are one job here. The archive is read by ranges in
 * a worker; only the listing and the entries asked for come back to the page.
 */
export default function Tool() {
  useSeo('zip-tool', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [listing, setListing] = createSignal<ArchiveListing | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal('');
  const [filter, setFilter] = createSignal('');
  const [preview, setPreview] = createSignal<PreviewState | null>(null);
  const [rowError, setRowError] = createSignal('');
  const [progress, setProgress] = createSignal<{ done: number; total: number } | null>(null);
  const [result, setResult] = createSignal('');
  const [dragging, setDragging] = createSignal(false);
  let stopAll: AbortController | null = null;

  const clearPreview = () => {
    const p = preview();
    if (p?.url) URL.revokeObjectURL(p.url);
    setPreview(null);
  };
  onCleanup(() => {
    clearPreview();
    stopAll?.abort();
  });

  async function accept(f: File) {
    stopAll?.abort();
    clearPreview();
    setFile(f);
    setListing(null);
    setError('');
    setRowError('');
    setResult('');
    setFilter('');
    setBusy('Reading the table of contents…');
    try {
      setListing(await job<ArchiveListing>({ op: 'list', file: f }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'This file could not be read as a ZIP.');
    } finally {
      setBusy('');
    }
  }
  usePasteFiles(anyFile, (files) => void accept(files[0]!));

  const plan = createMemo<ExtractPlan | null>(() => {
    const l = listing();
    return l ? planExtractAll(l.entries) : null;
  });
  const folders = () => listing()?.entries.filter((e) => e.isDir).length ?? 0;
  const unsafe = () => listing()?.entries.filter((e) => e.unsafe) ?? [];
  const locked = () => listing()?.entries.filter((e) => !e.isDir && !e.unsafe && !e.supported) ?? [];
  const bomb = () => {
    const l = listing();
    return !!l && l.totalCompressed > 0 && l.totalBytes / l.totalCompressed > BOMB_RATIO && l.totalBytes > 100 * 1024 * 1024;
  };
  const rows = createMemo(() => {
    const q = filter().trim().toLowerCase();
    const all = listing()?.entries ?? [];
    return q ? all.filter((e) => e.name.toLowerCase().includes(q)) : all;
  });

  async function one(e: ArchiveEntry): Promise<Uint8Array> {
    const [bytes] = await job<Uint8Array[]>({ op: 'extract', file: file()!, entries: [e] });
    return bytes!;
  }

  async function downloadEntry(e: ArchiveEntry) {
    setRowError('');
    try {
      download(new Blob([(await one(e)) as BlobPart]), base(e.name));
    } catch (err) {
      setRowError(err instanceof Error ? err.message : `${e.name} could not be unpacked.`);
    }
  }

  async function showPreview(e: ArchiveEntry) {
    clearPreview();
    setRowError('');
    const kind = previewKind(e.name)!;
    if (kind === 'image' && e.sizeBytes > IMAGE_PREVIEW) {
      setPreview({ name: e.name, kind, error: `This image is ${size(e.sizeBytes)}; previews stop at ${size(IMAGE_PREVIEW)}. Download it instead.` });
      return;
    }
    try {
      if (kind === 'text') {
        const [bytes] = await job<Uint8Array[]>({ op: 'extract', file: file()!, entries: [e], limit: TEXT_PREVIEW, truncate: true });
        setPreview({ name: e.name, kind, text: new TextDecoder().decode(bytes!), truncated: e.sizeBytes > TEXT_PREVIEW });
      } else {
        const ext = e.name.slice(e.name.lastIndexOf('.') + 1).toLowerCase();
        const url = URL.createObjectURL(new Blob([(await one(e)) as BlobPart], { type: MIME[ext] ?? 'application/octet-stream' }));
        setPreview({ name: e.name, kind, url });
      }
    } catch (err) {
      setPreview({ name: e.name, kind, error: err instanceof Error ? err.message : 'This entry could not be previewed.' });
    }
  }

  async function extractAll() {
    const p = plan();
    const f = file();
    if (!p || !f || p.files.length === 0 || p.overLimit) return;
    const pick = dirPicker();
    let root: FileSystemDirectoryHandle | null = null;
    if (pick) {
      try {
        root = await pick();
      } catch {
        return; // The visitor closed the folder picker.
      }
    }
    stopAll?.abort();
    const ctl = new AbortController();
    stopAll = ctl;
    setResult('');
    setRowError('');
    setProgress({ done: 0, total: p.files.length });
    try {
      let i = 0;
      while (i < p.files.length) {
        const batch: ArchiveEntry[] = [];
        let bytes = 0;
        while (i < p.files.length && batch.length < BATCH_COUNT && (batch.length === 0 || bytes + p.files[i]!.sizeBytes <= BATCH_BYTES)) {
          bytes += p.files[i]!.sizeBytes;
          batch.push(p.files[i++]!);
        }
        const out = await job<Uint8Array[]>({ op: 'extract', file: f, entries: batch }, ctl.signal);
        for (let k = 0; k < batch.length; k++) {
          if (ctl.signal.aborted) throw new Error('Cancelled');
          if (root) await writeInto(root, batch[k]!.name, out[k]!);
          else {
            download(new Blob([out[k]! as BlobPart]), batch[k]!.name.replace(/[\\/]/g, '_'));
            // Browsers drop downloads fired in the same instant.
            await new Promise((r) => setTimeout(r, 150));
          }
          setProgress({ done: i - batch.length + k + 1, total: p.files.length });
        }
      }
      setResult(
        root
          ? `Extracted ${count(p.files.length, 'file', 'files')} into the folder you chose, with their folders.`
          : `Downloaded ${count(p.files.length, 'file', 'files')}. Folder paths are joined with _ in the names, because this browser cannot write folders.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Extracting stopped.';
      setRowError(msg === 'Cancelled' ? 'Stopped. The files already written are kept.' : msg);
    } finally {
      setProgress(null);
      if (stopAll === ctl) stopAll = null;
    }
  }

  const quiet =
    'inline-flex min-h-9 items-center rounded border border-border bg-transparent px-2 text-xs font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main
      class="mx-auto max-w-3xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        setDragging(false);
        if (!f) return;
        e.preventDefault();
        void accept(f);
      }}
    >
      <ToolHero title={copy.heroTitle} tool="zip-tool" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
          <label class="mb-2 block text-sm font-medium" for="zip-tool-file">
            ZIP file
          </label>
          <input
            id="zip-tool-file"
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed,.docx,.xlsx,.pptx,.epub,.jar,.apk,.odt,.ods"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) void accept(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">Or drop one anywhere on this page, or paste it. It is read here and never uploaded.</p>
        </div>

        <Show when={typeof DecompressionStream === 'undefined'}>
          <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
            This browser cannot unpack compressed (deflate) entries, which is most of them. You can still list any archive and
            extract stored entries. A current Chrome, Firefox, Safari or Edge unpacks everything.
          </p>
        </Show>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">{busy()}</p>
        </Show>
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={listing()}>
          {(l) => (
            <div class="space-y-4">
              <div class="rounded border border-border bg-surface p-4 text-sm text-fg">
                <p class="break-all font-medium">{file()?.name}</p>
                <p class="mt-1">
                  {count(l().fileCount, 'file', 'files')}
                  {folders() ? `, ${count(folders(), 'folder', 'folders')}` : ''} · {size(l().totalBytes)} unpacked, {size(l().totalCompressed)} packed
                  {l().totalBytes > 0 ? ` (${savedPercent(l().totalBytes, l().totalCompressed)}% smaller)` : ''}
                </p>
                <Show when={l().kind !== 'archive'}>
                  <p class="mt-1 text-muted">
                    {l().kind === 'epub' ? 'This is an EPUB book: a ZIP of web pages and pictures.' : 'This is an Office document: a ZIP of XML parts and media.'}
                  </p>
                </Show>
              </div>

              <Show when={unsafe().length > 0}>
                <div class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                  <p class="font-medium">
                    {count(unsafe().length, 'entry has a path', 'entries have paths')} that would land outside the folder you extract to.
                    They are listed but will not be extracted.
                  </p>
                  <ul class="mt-2 list-disc space-y-1 ps-5">
                    <For each={unsafe().slice(0, 5)}>
                      {(e) => (
                        <li>
                          <code class="break-all">{e.name}</code>: {e.unsafe}
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              </Show>
              <Show when={bomb()}>
                <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                  This archive claims to unpack to {size(l().totalBytes)} from {size(l().totalCompressed)}, more than {BOMB_RATIO} times its size.
                  Real files rarely compress that well; it may be a zip bomb. Each entry is stopped if it grows past what it declares.
                </p>
              </Show>
              <Show when={locked().length > 0}>
                <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                  {count(locked().length, 'entry', 'entries')} cannot be unpacked here: {locked()[0]!.encrypted ? 'password protected' : `packed with ${locked()[0]!.methodName}`}
                  {locked().length > 1 ? ' or similar' : ''}. 7-Zip opens those.
                </p>
              </Show>

              <div class="flex flex-wrap items-center gap-3">
                <Show
                  when={!progress()}
                  fallback={
                    <>
                      <p class="text-sm text-muted" role="status">
                        Extracting {progress()!.done.toLocaleString('en')} of {progress()!.total.toLocaleString('en')}…
                      </p>
                      <button type="button" class={quiet} onClick={() => stopAll?.abort()}>
                        Stop
                      </button>
                    </>
                  }
                >
                  <Button onClick={() => void extractAll()} disabled={!plan() || plan()!.files.length === 0 || plan()!.overLimit}>
                    {dirPicker() ? 'Extract all to a folder' : 'Download all files'}
                  </Button>
                </Show>
              </div>
              <Show when={plan()?.overLimit}>
                <p class="text-sm text-fg">
                  Everything together unpacks to {size(plan()!.totalBytes)}, over this tool’s {size(EXTRACT_LIMIT)} limit for one go, because a tab holds
                  what it unpacks in memory. Download the entries you need one at a time, or use a desktop unzip tool.
                </p>
              </Show>
              <Show when={result()}>
                <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">{result()}</p>
              </Show>
              <Show when={rowError()}>
                <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{rowError()}</p>
              </Show>

              <Show when={preview()}>
                {(p) => (
                  <div class="rounded border border-border bg-surface p-3">
                    <div class="mb-2 flex items-center justify-between gap-2">
                      <p class="break-all text-sm font-medium text-fg">{p().name}</p>
                      <button type="button" class={quiet} onClick={clearPreview}>
                        Close preview
                      </button>
                    </div>
                    <Show when={p().error}>
                      <p class="text-sm text-fg">{p().error}</p>
                    </Show>
                    <Show when={p().text !== undefined}>
                      <pre class="box-border max-h-96 overflow-auto whitespace-pre-wrap break-words rounded bg-bg p-3 text-xs text-fg">{p().text}</pre>
                      <Show when={p().truncated}>
                        <p class="mt-1 text-xs text-muted">Showing the first 64 KB.</p>
                      </Show>
                    </Show>
                    <Show when={p().url}>
                      <img src={p().url} alt={`Preview of ${base(p().name)}`} class="max-h-96 max-w-full rounded" />
                    </Show>
                  </div>
                )}
              </Show>

              <Show when={l().entries.length > 20}>
                <div>
                  <label class="mb-2 block text-sm font-medium" for="zip-tool-filter">
                    Filter entries
                  </label>
                  <input
                    id="zip-tool-filter"
                    type="search"
                    value={filter()}
                    onInput={(e) => setFilter(e.currentTarget.value)}
                    class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                  />
                </div>
              </Show>

              <div class="overflow-x-auto rounded border border-border">
                <table class="w-full text-sm">
                  <thead class="bg-surface text-left text-xs text-muted">
                    <tr>
                      <th class="px-3 py-2 font-medium">Name</th>
                      <th class="px-3 py-2 text-right font-medium">Size</th>
                      <th class="px-3 py-2 text-right font-medium">Saved</th>
                      <th class="hidden px-3 py-2 font-medium sm:table-cell">Modified</th>
                      <th class="px-3 py-2 font-medium">
                        <span class="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={rows().slice(0, SHOWN)}>
                      {(e) => (
                        <tr class="border-t border-border align-top">
                          <td class="px-3 py-2">
                            <span class={`break-all ${e.isDir ? 'text-muted' : 'text-fg'}`}>{e.name}</span>
                            <Show when={e.unsafe}>
                              <span class="ms-2 rounded bg-danger-soft px-1.5 text-xs text-fg">unsafe path</span>
                            </Show>
                            <Show when={!e.isDir && !e.unsafe && !e.supported}>
                              <span class="ms-2 rounded bg-surface px-1.5 text-xs text-muted">{e.encrypted ? 'password' : e.methodName}</span>
                            </Show>
                          </td>
                          <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-fg">{e.isDir ? '' : size(e.sizeBytes)}</td>
                          <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-muted">
                            {e.isDir ? '' : `${savedPercent(e.sizeBytes, e.compressedBytes)}%`}
                          </td>
                          <td class="hidden whitespace-nowrap px-3 py-2 text-muted sm:table-cell">{e.modified}</td>
                          <td class="whitespace-nowrap px-3 py-2 text-right">
                            <Show when={!e.isDir && !e.unsafe && e.supported}>
                              <div class="flex justify-end gap-1">
                                <Show when={previewKind(e.name)}>
                                  <button type="button" class={quiet} onClick={() => void showPreview(e)} aria-label={`Preview ${e.name}`}>
                                    Preview
                                  </button>
                                </Show>
                                <button type="button" class={quiet} onClick={() => void downloadEntry(e)} aria-label={`Download ${e.name}`}>
                                  Download
                                </button>
                              </div>
                            </Show>
                          </td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
              <Show when={rows().length > SHOWN}>
                <p class="text-xs text-muted">
                  Showing the first {SHOWN} of {rows().length.toLocaleString('en')} entries. Type in the filter to find the rest.
                </p>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="zip-tool" copy={copy} />
    </main>
  );
}
