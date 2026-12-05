import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/docx-to-pdf';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles } from '../../lib/paste';
import { runOnce, workerOrNull } from '@core/workers/once';
import { convertDocx, MAX_DOCX_BYTES, type DocxPdf, type DocxPdfRequest } from '@core/docx/convert';
import type { Paper } from '@core/markdown/pdf';
import copy from '../../catalogue/docx-to-pdf/copy';

/**
 * Word to PDF (English only; see src/catalogue).
 *
 * The .docx is read and the PDF written in a worker (core/docx/convert), so a
 * long report with pictures does not freeze the page. The one question is the
 * paper size; the layout is the Markdown tool's, decided in core/markdown/pdf.
 * Whatever the file holds that the PDF does not carry is listed under the
 * result rather than dropped quietly.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/docx/convert.worker.ts', import.meta.url), { type: 'module' }));

const WORD = /\.(docx|docm|dotx|dotm)$/i;
const isWord = (f: File) => WORD.test(f.name) || f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const codePoint = (c: string) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
const shown = (c: string) => (/\p{C}/u.test(c) ? codePoint(c) : `“${c}” (${codePoint(c)})`);

export default function Tool() {
  useSeo('docx-to-pdf', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [paper, setPaper] = createSignal<Paper>('a4');
  const [numbers, setNumbers] = createSignal(true);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<(DocxPdf & { url: string }) | null>(null);
  let job: AbortController | null = null;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
  };
  onCleanup(() => {
    job?.abort();
    clearResult();
  });

  /** A result made with other settings would be a wrong download, so any change drops it. */
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    clearResult();
  };

  function pick(f: File) {
    job?.abort();
    clearResult();
    setError('');
    if (f.size > MAX_DOCX_BYTES) {
      setFile(null);
      setError(`${f.name} is ${kb(f.size)}. Word files up to ${kb(MAX_DOCX_BYTES)} can be converted here.`);
      return;
    }
    setFile(f);
  }

  usePasteFiles(isWord, (files) => pick(files[0]!));

  async function convert() {
    const f = file();
    if (!f) return;
    job?.abort();
    const controller = new AbortController();
    job = controller;
    setBusy(true);
    setError('');
    clearResult();
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const req: DocxPdfRequest = { bytes, paper: paper(), pageNumbers: numbers(), name: f.name };
      const out = await runOnce<DocxPdfRequest, DocxPdf>(makeWorker, req, {
        signal: controller.signal,
        transfer: [bytes.buffer],
        fallback: convertDocx,
      });
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(new Blob([out.bytes as BlobPart], { type: 'application/pdf' }));
      setResult({ ...out, url });
    } catch (err) {
      if (controller.signal.aborted) return;
      const message = err instanceof Error ? err.message : '';
      // The reader's own refusals start "This" and say what to do; anything
      // else is a failure inside the PDF writer, which the visitor cannot fix.
      setError(message.startsWith('This ') ? message : 'The PDF could not be made from this file. It may be damaged, or too large for this device.');
    } finally {
      if (job === controller) setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="docx-to-pdf" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="docx-to-pdf-file">
            Choose a Word file
          </label>
          <input
            id="docx-to-pdf-file"
            type="file"
            accept=".docx,.docm,.dotx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (f) pick(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">
            <Show when={file()} fallback="A .docx file, or paste one with Ctrl+V. It is read in this tab and not uploaded.">
              {(f) => `${f().name}, ${kb(f().size)}. Read in this tab, not uploaded.`}
            </Show>
          </p>
        </div>

        <div class="flex flex-wrap items-end gap-6">
          <div class="space-y-2">
            <p class="m-0 text-sm font-medium">Paper</p>
            <SegmentedControl
              aria-label="Paper"
              options={[
                { value: 'a4' as const, label: 'A4' },
                { value: 'letter' as const, label: 'US Letter' },
              ]}
              value={paper()}
              onChange={change(setPaper)}
            />
          </div>
          <label class="flex min-h-11 items-center gap-2 text-sm text-fg">
            <input type="checkbox" checked={numbers()} onChange={(e) => change(setNumbers)(e.currentTarget.checked)} class="h-4 w-4 accent-[var(--zen-color-primary)]" />
            Number the pages
          </label>
        </div>

        <Button onClick={() => void convert()} disabled={busy() || !file()}>
          {busy() ? 'Converting…' : 'Convert to PDF'}
        </Button>

        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>

        <Show when={result()}>
          {(r) => (
            <div class="space-y-3">
              <p class="m-0 text-sm text-fg" role="status">
                {r().pages === 1 ? '1 page' : `${r().pages.toLocaleString('en')} pages`} · {paper() === 'a4' ? 'A4' : 'US Letter'} · {kb(r().bytes.byteLength)}
              </p>
              <Show when={r().unsupported.length > 0}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                  The PDF’s built-in fonts cannot draw {r().unsupported.length === 1 ? 'this character' : `these ${r().unsupported.length} characters`}, so each was printed as “?”:{' '}
                  {r().unsupported.slice(0, 20).map(shown).join(', ')}
                  {r().unsupported.length > 20 ? ` and ${r().unsupported.length - 20} more` : ''}.
                </p>
              </Show>
              <Show when={r().skippedPictures > 0 || r().notes.length > 0}>
                <div class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                  <p class="m-0">Not in the PDF:</p>
                  <ul class="m-0 mt-1 ps-5">
                    <Show when={r().skippedPictures > 0}>
                      <li>
                        {r().skippedPictures === 1 ? '1 picture' : `${r().skippedPictures} pictures`} in a format other than PNG or JPEG (such as EMF, WMF, GIF, TIFF or SVG)
                      </li>
                    </Show>
                    <For each={r().notes}>{(n) => <li>{n}</li>}</For>
                  </ul>
                </div>
              </Show>
              <a href={r().url} download={r().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                Download {r().name}
              </a>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="docx-to-pdf" copy={copy} />
    </main>
  );
}
