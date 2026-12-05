import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { runInspectJob } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-page-counter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { countSummary, formatBytes } from '@core/pdf/inspect/format';
import copy from '../../catalogue/pdf-page-counter/copy';

/**
 * PDF Page Counter (English only; see src/catalogue). Many PDFs at once, one
 * worker job per file, counted in the order they were added. The totals are
 * what a print quote needs: pages, and sheets single- and double-sided.
 */

type Row = { id: number; name: string; size: number; state: 'reading' | 'done' | 'failed'; pages: number; locked: boolean };

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export default function Tool() {
  useSeo('pdf-page-counter', copy);
  const [rows, setRows] = createSignal<Row[]>([]);
  const [dragging, setDragging] = createSignal(false);
  let nextId = 0;
  let queue: Promise<void> = Promise.resolve();
  const controller = new AbortController();
  onCleanup(() => controller.abort());

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  function add(files: File[]) {
    for (const f of files) {
      const id = nextId++;
      setRows((rs) => [...rs, { id, name: f.name, size: f.size, state: 'reading', pages: 0, locked: false }]);
      // One file at a time: each job holds a whole PDF in memory, and fifty
      // of them at once is how a phone tab gets killed.
      queue = queue.then(async () => {
        if (!rows().some((r) => r.id === id)) return;
        try {
          const bytes = new Uint8Array(await f.arrayBuffer());
          const reply = await runInspectJob({ job: 'count', bytes }, controller.signal);
          if (reply.job === 'count') update(id, { state: 'done', pages: reply.pages, locked: reply.encrypted });
        } catch {
          update(id, { state: 'failed' });
        }
      });
    }
  }
  usePasteFiles(isPdf, add);

  const counted = createMemo(() => rows().filter((r) => r.state === 'done'));
  const summary = createMemo(() => countSummary(counted().map((r) => r.pages)));
  const reading = () => rows().some((r) => r.state === 'reading');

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
        const files = Array.from(e.dataTransfer?.files ?? []).filter(isPdf);
        if (!files.length) return;
        e.preventDefault();
        add(files);
      }}
    >
      <ToolHero title={copy.heroTitle} tool="pdf-page-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
          <label class="mb-2 block text-sm font-medium" for="pdf-page-counter-file">
            Choose PDFs
          </label>
          <input
            id="pdf-page-counter-file"
            type="file"
            multiple
            accept="application/pdf,.pdf"
            onChange={(e) => {
              const files = Array.from(e.currentTarget.files ?? []);
              e.currentTarget.value = '';
              add(files);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">
            Pick as many as you like, drop them on this page, or paste them. Each file is read on this device and never uploaded.
          </p>
        </div>

        <Show when={rows().length > 0}>
          <div class="space-y-4">
            <div class="rounded border border-border bg-surface p-4" role="status">
              <p class="text-2xl font-semibold text-fg">Total: {plural(summary().pages, 'page')}</p>
              <p class="mt-1 text-sm text-muted">
                in {plural(summary().files, 'file')}
                <Show when={reading()}>, still counting</Show>
              </p>
              <p class="mt-3 text-sm text-fg">
                Printed single-sided: {plural(summary().singleSidedSheets, 'sheet')}. Double-sided:{' '}
                {plural(summary().doubleSidedSheets, 'sheet')}, with each document starting on a new sheet.
              </p>
            </div>

            <div class="overflow-hidden rounded border border-border">
              <table class="w-full table-fixed text-sm">
                <thead class="bg-surface text-left text-muted">
                  <tr>
                    <th scope="col" class="px-3 py-2 font-medium">File</th>
                    <th scope="col" class="w-28 px-3 py-2 text-right font-medium">Pages</th>
                    <th scope="col" class="w-12 px-1 py-2">
                      <span class="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <For each={rows()}>
                    {(r) => (
                      <tr class="border-t border-border">
                        <td class="px-3 py-2 text-fg [overflow-wrap:anywhere]">
                          {r.name}
                          <span class="block text-xs text-muted">
                            {formatBytes(r.size)}
                            <Show when={r.locked}> · password-protected, counted anyway</Show>
                          </span>
                        </td>
                        <td class="px-3 py-2 text-right font-mono text-fg">
                          {r.state === 'done' ? plural(r.pages, 'page') : r.state === 'reading' ? 'Counting…' : 'Not a readable PDF'}
                        </td>
                        <td class="px-1 py-2 text-right">
                          <button
                            type="button"
                            aria-label={`Remove ${r.name}`}
                            class="inline-flex h-9 w-9 items-center justify-center rounded text-muted hover:text-fg"
                            onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
            <button
              type="button"
              class="inline-flex min-h-11 items-center rounded border border-border px-4 text-sm font-medium text-fg transition hover:border-accent"
              onClick={() => setRows([])}
            >
              Clear the list
            </button>
          </div>
        </Show>
      </div>
      <ToolContent route="pdf-page-counter" copy={copy} />
    </main>
  );
}
