import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { Button, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfToTextPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { pdfToText, PdfPasswordError } from '@core/pdf/to-text';
import { joinPages, countWords } from '@core/pdf/text-layout';
import copy from '../../catalogue/pdf-to-text/copy';

/**
 * PDF to Text (English only; see src/catalogue).
 *
 * There is nothing to configure before the result exists, so picking a file IS
 * the action: the text is read straight away and the one choice that matters,
 * whether to label pages, is applied to the result rather than asked up front.
 *
 * An all-empty result is reported as what it almost always is, a scan, rather
 * than handed over as an empty file.
 */

const UI = {
  pickLabel: 'Choose a PDF',
  reading: 'Reading page text… {percent}%',
  pageNumbers: 'Label each page (Page 1, Page 2, …)',
  stats: '{pages} pages · {words} words',
  statsOne: '1 page · {words} words',
  copy: 'Copy text',
  copied: 'Copied',
  download: 'Download .txt',
  scanned:
    'This PDF has no text inside it. It is almost certainly a scan or a photo, where each page is a picture of text. Reading words out of a picture (OCR) is not something this site does.',
  password:
    'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then try again.',
  failed: 'This file could not be read as a PDF. It may be damaged, or not a PDF at all.',
};

const fill = (s: string, p: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? ''));

export default function PdfToTextTool() {
  const { m, path } = useI18n();
  useSeo('pdf-to-text', copy);

  const [file, setFile] = createSignal<File | null>(null);
  const [pages, setPages] = createSignal<string[] | null>(null);
  const [progress, setProgress] = createSignal(0);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [pageNumbers, setPageNumbers] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  let reading: AbortController | null = null;
  onCleanup(() => reading?.abort());

  const text = createMemo(() => {
    const p = pages();
    return p ? joinPages(p, { pageNumbers: pageNumbers() }) : '';
  });
  /** True when no page carried any text: the PDF is a scan. */
  const empty = () => (pages()?.every((p) => p === '') ?? false);
  const words = createMemo(() => countWords(pages()?.join('\n') ?? ''));

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const picked = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (picked) void read(picked);
  }

  usePasteFiles(isPdf, (files) => void read(files[0]!));

  async function read(picked: File) {
    reading?.abort();
    const controller = new AbortController();
    reading = controller;
    setFile(picked);
    setPages(null);
    setError('');
    setCopied(false);
    setProgress(0);
    setBusy(true);
    try {
      const result = await pdfToText(picked, setProgress, controller.signal);
      if (!controller.signal.aborted) setPages(result);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof PdfPasswordError ? UI.password : UI.failed);
    } finally {
      if (reading === controller) setBusy(false);
    }
  }

  async function copyText() {
    await navigator.clipboard.writeText(text());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(file()?.name ?? 'document').replace(/\.pdf$/i, '')}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-to-text" preview={PdfToTextPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="to-text-file">
            {UI.pickLabel}
          </label>
          <input
            id="to-text-file"
            type="file"
            accept="application/pdf,.pdf"
            onChange={onPick}
            class="block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
        </div>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">
            {fill(UI.reading, { percent: Math.round(progress() * 100) })}
          </p>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === UI.password}>
              <a href={path('pdf-password')} class="text-accent underline">
                Open the password tool
              </a>
            </Show>
          </p>
        </Show>

        <Show when={pages() && empty()}>
          <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
            {UI.scanned}
          </p>
        </Show>

        <Show when={pages() && !empty()}>
          <div class="space-y-3">
            <p class="text-sm text-muted" role="status">
              {pages()!.length === 1
                ? fill(UI.statsOne, { words: words().toLocaleString('en') })
                : fill(UI.stats, { pages: pages()!.length, words: words().toLocaleString('en') })}
            </p>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={pageNumbers()} onChange={setPageNumbers} />
              {UI.pageNumbers}
            </label>
            <textarea
              readOnly
              aria-label="Extracted text"
              class="h-80 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
              value={text()}
            />
            <div class="flex flex-wrap gap-2">
              <Button onClick={() => void copyText()}>{copied() ? UI.copied : UI.copy}</Button>
              <button
                type="button"
                onClick={download}
                class="inline-flex items-center rounded border border-border px-4 py-2 text-sm font-medium text-fg transition hover:border-accent"
              >
                {UI.download}
              </button>
            </div>
          </div>
        </Show>
      </div>
      <ToolContent route="pdf-to-text" copy={copy} />
    </main>
  );
}
