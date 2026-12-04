import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/zip-create';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { runOnce, workerOrNull } from '@core/workers/once';
import { archiveName, archivePaths, buildZip, checkBatch, type ZipItem } from '@core/archive/zip-build';
import copy from '../../catalogue/zip-create/copy';

const size = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`;
const count = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const SHOWN = 200;

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));

/** A dropped folder arrives as an entry tree; walk it so the archive keeps its structure. */
async function walk(entry: FileSystemEntry, out: ZipItem[]): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej));
    out.push({ path: entry.fullPath.replace(/^\//, ''), file });
    return;
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  // readEntries hands back at most about a hundred at a time; an empty batch means done.
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej));
    if (batch.length === 0) break;
    for (const child of batch) await walk(child, out);
  }
}

/** ZIP Creator (English only; see src/catalogue). Files are read and zipped in a worker on this device. */
export default function Tool() {
  useSeo('zip-create', copy);
  const [items, setItems] = createSignal<ZipItem[]>([]);
  const [name, setName] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [done, setDone] = createSignal('');
  const [dragging, setDragging] = createSignal(false);

  const add = (more: ZipItem[]) => {
    if (more.length === 0) return;
    setItems((cur) => [...cur, ...more]);
    setDone('');
    setError('');
  };
  usePasteFiles(anyFile, (files) => add(files.map((file) => ({ path: file.name, file }))));

  const total = createMemo(() => items().reduce((n, i) => n + i.file.size, 0));
  const problem = createMemo(() => (items().length ? checkBatch(items().map((i) => i.file)) : null));
  const paths = createMemo(() => archivePaths(items().map((i) => i.path)));
  const outName = () => {
    const typed = name().trim().replace(/[\\/:*?"<>|]/g, '_');
    if (!typed) return archiveName(paths());
    return /\.zip$/i.test(typed) ? typed : `${typed}.zip`;
  };

  async function create() {
    const list = items();
    if (checkBatch(list.map((i) => i.file))) return;
    setBusy(true);
    setError('');
    setDone('');
    try {
      const bytes = await runOnce<ZipItem[], Uint8Array>(makeWorker, list, { fallback: buildZip });
      download(new Blob([bytes as BlobPart], { type: 'application/zip' }), outName());
      setDone(`${outName()} is ready: ${count(list.length, 'file', 'files')}, ${size(bytes.length)}.`);
    } catch (err) {
      setError(
        err instanceof RangeError || (err instanceof Error && /memory|allocation/i.test(err.message))
          ? 'This tab ran out of memory making the archive. Try fewer or smaller files at a time.'
          : err instanceof Error && err.message
            ? err.message
            : 'The archive could not be made. A file may have been moved or deleted since you added it.',
      );
    } finally {
      setBusy(false);
    }
  }

  const pickerClass =
    'box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';
  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main
      class="mx-auto max-w-2xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        setDragging(false);
        const dt = e.dataTransfer;
        if (!dt || dt.files.length === 0) return;
        e.preventDefault();
        // Entries must be taken now: the DataTransfer is emptied once this handler returns.
        const entries = [...dt.items].map((i) => i.webkitGetAsEntry?.()).filter((x): x is FileSystemEntry => !!x);
        if (entries.length === 0) {
          add([...dt.files].map((file) => ({ path: file.name, file })));
          return;
        }
        void (async () => {
          const out: ZipItem[] = [];
          try {
            for (const en of entries) await walk(en, out);
          } catch {
            setError('Part of that folder could not be read. Try choosing it with the Folder button instead.');
          }
          add(out);
        })();
      }}
    >
      <ToolHero title={copy.heroTitle} tool="zip-create" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class={`space-y-4 rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
          <div>
            <label class="mb-2 block text-sm font-medium" for="zip-create-files">
              Files
            </label>
            <input
              id="zip-create-files"
              type="file"
              multiple
              onChange={(e) => {
                const files = [...(e.currentTarget.files ?? [])];
                add(files.map((file) => ({ path: file.name, file })));
                e.currentTarget.value = '';
              }}
              class={pickerClass}
            />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="zip-create-folder">
              Folder
            </label>
            <input
              id="zip-create-folder"
              type="file"
              // @ts-expect-error webkitdirectory is not in Solid's typings, but every current browser supports it.
              webkitdirectory
              onChange={(e) => {
                const files = [...(e.currentTarget.files ?? [])];
                add(files.map((file) => ({ path: file.webkitRelativePath || file.name, file })));
                e.currentTarget.value = '';
              }}
              class={pickerClass}
            />
          </div>
          <p class="text-xs text-muted">Or drop files or folders anywhere on this page. They are read here and never uploaded.</p>
        </div>

        <Show when={items().length > 0}>
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm text-fg">
                {count(items().length, 'file', 'files')} · {size(total())}
              </p>
              <button type="button" class={quiet} onClick={() => setItems([])} disabled={busy()}>
                Clear
              </button>
            </div>
            <ul class="max-h-64 overflow-auto rounded border border-border bg-surface p-3 text-sm">
              <For each={paths().slice(0, SHOWN)}>
                {(p, i) => (
                  <li class="flex justify-between gap-3 py-0.5">
                    <span class="break-all text-fg">{p}</span>
                    <span class="whitespace-nowrap tabular-nums text-muted">{size(items()[i()]?.file.size ?? 0)}</span>
                  </li>
                )}
              </For>
              <Show when={items().length > SHOWN}>
                <li class="pt-1 text-xs text-muted">and {(items().length - SHOWN).toLocaleString('en')} more</li>
              </Show>
            </ul>

            <div>
              <label class="mb-2 block text-sm font-medium" for="zip-create-name">
                Archive name
              </label>
              <input
                id="zip-create-name"
                type="text"
                placeholder={archiveName(paths())}
                value={name()}
                onInput={(e) => setName(e.currentTarget.value)}
                class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
              />
            </div>

            <Show when={problem()}>
              <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{problem()}</p>
            </Show>

            <Button onClick={() => void create()} disabled={busy() || !!problem()}>
              {busy() ? 'Making the ZIP…' : 'Create ZIP'}
            </Button>
          </div>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>
        <Show when={done()}>
          <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
            {done()} Files are stored as they are, not compressed again, so the archive is about the size of the files.
          </p>
        </Show>
      </div>
      <ToolContent route="zip-create" copy={copy} />
    </main>
  );
}
