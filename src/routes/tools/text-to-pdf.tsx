import { createEffect, createSignal, on, onCleanup, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { SelectField } from '../../components/DesignControls';
import { Preview } from '../previews/text-to-pdf';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import { openPdfView } from '@core/pdf/edit/render';
import {
  buildTextPdf,
  textPdfName,
  PRESETS,
  MAX_TEXT_CHARS,
  type Family,
  type MarginSize,
  type Paper,
  type PresetKey,
  type TextPdf,
  type TextPdfRequest,
} from '@core/pdf/text-pdf';
import copy from '../../catalogue/text-to-pdf/copy';

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/pdf/text-pdf.worker.ts', import.meta.url), { type: 'module' }));

/** A .txt file this large is a log, not a document; past it the page says so. */
const MAX_FILE_BYTES = 8 * 1024 * 1024;

const FAMILIES: { value: Family; label: string }[] = [
  { value: 'helvetica', label: 'Helvetica (sans serif)' },
  { value: 'times', label: 'Times (serif)' },
  { value: 'courier', label: 'Courier (fixed width)' },
];
const SIZES = ['8', '9', '10', '11', '12', '14', '16', '18'].map((v) => ({ value: v, label: `${v} pt` }));

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const codePoint = (c: string) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
const shown = (c: string) => (/\p{C}/u.test(c) ? codePoint(c) : `“${c}” (${codePoint(c)})`);

/**
 * Text to PDF (English only; see src/catalogue). The PDF is rebuilt in a
 * worker a moment after each change, so the page count and the first page are
 * always the real result rather than an estimate, and Download is one click.
 */
export default function Tool() {
  useSeo('text-to-pdf', copy);
  const [text, setText] = createSignal('');
  const [fileName, setFileName] = createSignal<string | null>(null);
  const [paper, setPaper] = createSignal<Paper>('a4');
  const [margin, setMargin] = createSignal<MarginSize>('normal');
  const [family, setFamily] = createSignal<Family>('helvetica');
  const [size, setSize] = createSignal(12);
  const [result, setResult] = createSignal<(TextPdf & { url: string; name: string }) | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let canvas!: HTMLCanvasElement;
  let job: AbortController | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const preset = () => PRESETS.find((p) => p.family === family() && p.size === size())?.key ?? ('' as PresetKey);
  const tooLong = () => text().length > MAX_TEXT_CHARS;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
  };
  onCleanup(() => {
    job?.abort();
    clearTimeout(timer);
    clearResult();
  });

  async function build() {
    job?.abort();
    const controller = new AbortController();
    job = controller;
    const req: TextPdfRequest = {
      text: text(),
      options: { paper: paper(), margin: margin(), family: family(), size: size() },
      title: (fileName() ?? 'text').replace(/\.[^.]*$/, ''),
    };
    setBusy(true);
    try {
      const out = await runOnce<TextPdfRequest, TextPdf>(makeWorker, req, { signal: controller.signal, fallback: buildTextPdf });
      if (controller.signal.aborted) return;
      clearResult();
      setError('');
      const url = URL.createObjectURL(new Blob([out.bytes as BlobPart], { type: 'application/pdf' }));
      setResult({ ...out, url, name: textPdfName(fileName()) });
      const view = await openPdfView(out.bytes);
      try {
        if (!controller.signal.aborted) await view.render(0, canvas, Math.min(560, canvas.parentElement?.clientWidth || 560));
      } finally {
        view.destroy();
      }
    } catch {
      if (!controller.signal.aborted) setError('The PDF could not be made. The text may be too large for this device.');
    } finally {
      if (job === controller) setBusy(false);
    }
  }

  createEffect(
    on([text, paper, margin, family, size], () => {
      clearTimeout(timer);
      if (text().trim() === '' || tooLong()) {
        job?.abort();
        setBusy(false);
        clearResult();
        return;
      }
      timer = setTimeout(() => void build(), 300);
    }),
  );

  async function open(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) {
      setError(`${f.name} is ${kb(f.size)}. Files up to ${kb(MAX_FILE_BYTES)} can be turned into a PDF here.`);
      return;
    }
    setError('');
    setFileName(f.name);
    setText(await f.text());
  }

  const choosePreset = (key: PresetKey) => {
    const p = PRESETS.find((x) => x.key === key)!;
    setFamily(p.family);
    setSize(p.size);
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-to-pdf" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="text-to-pdf-text">
            Text
          </label>
          <textarea
            id="text-to-pdf-text"
            rows="10"
            value={text()}
            placeholder="Type or paste plain text here."
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            class="box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
          />
          <p class="mt-1 text-xs text-muted">
            {text().length.toLocaleString('en')} characters. A form feed (Ctrl+L in many editors) starts a new page.
          </p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for="text-to-pdf-file">
            Or open a .txt file
          </label>
          <input
            id="text-to-pdf-file"
            type="file"
            accept=".txt,.text,.log,.md,.csv,text/plain"
            onChange={(e) => void open(e)}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">The file is read in this tab. Nothing is uploaded.</p>
        </div>

        <div class="space-y-2">
          <p class="m-0 text-sm font-medium">Look</p>
          <div class="flex max-w-full flex-wrap">
            <SegmentedControl aria-label="Look" options={PRESETS.map((p) => ({ value: p.key, label: p.label }))} value={preset()} onChange={choosePreset} />
          </div>
          <p class="m-0 text-xs text-muted">Readable is 12 pt Helvetica. Compact fits more on a page in 10 pt Times. Code listing keeps columns lined up in 9 pt Courier.</p>
        </div>

        <div class="flex flex-wrap gap-6">
          <div class="space-y-2">
            <p class="m-0 text-sm font-medium">Paper</p>
            <SegmentedControl
              aria-label="Paper"
              options={[
                { value: 'a4' as const, label: 'A4' },
                { value: 'letter' as const, label: 'US Letter' },
              ]}
              value={paper()}
              onChange={setPaper}
            />
          </div>
          <div class="space-y-2">
            <p class="m-0 text-sm font-medium">Margins</p>
            <SegmentedControl
              aria-label="Margins"
              options={[
                { value: 'narrow' as const, label: 'Narrow' },
                { value: 'normal' as const, label: 'Normal' },
                { value: 'wide' as const, label: 'Wide' },
              ]}
              value={margin()}
              onChange={setMargin}
            />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <SelectField id="text-to-pdf-font" label="Font" value={family()} options={FAMILIES} onChange={setFamily} />
          <SelectField id="text-to-pdf-size" label="Size" value={String(size())} options={SIZES} onChange={(v) => setSize(Number(v))} />
        </div>

        <Show when={tooLong()}>
          <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="alert">
            This text is {text().length.toLocaleString('en')} characters. Up to {MAX_TEXT_CHARS.toLocaleString('en')} can be made into one PDF here; split it into parts first.
          </p>
        </Show>

        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>

        <Show when={busy() && !result()}>
          <p class="m-0 text-sm text-muted" role="status">
            Making the PDF…
          </p>
        </Show>

        <div class="space-y-3" hidden={!result()}>
          <Show when={result()}>
            {(r) => (
              <>
                <p class="m-0 text-sm text-fg" role="status">
                  {r().pages === 1 ? '1 page' : `${r().pages.toLocaleString('en')} pages`} · {paper() === 'a4' ? 'A4' : 'US Letter'} · {kb(r().bytes.byteLength)}
                </p>
                <Show when={r().missing.length > 0}>
                  <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                    The PDF’s built-in fonts cannot draw {r().missing.length === 1 ? 'this character' : `these ${r().missing.length} characters`}, so each was printed as “?”:{' '}
                    {r().missing.slice(0, 20).map(shown).join(', ')}
                    {r().missing.length > 20 ? ` and ${r().missing.length - 20} more` : ''}.
                  </p>
                </Show>
                <a href={r().url} download={r().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                  Download {r().name}
                </a>
              </>
            )}
          </Show>
          <div>
            <p class="mb-2 text-xs text-muted">First page</p>
            <canvas ref={canvas} aria-label="The first page of the PDF" class="block h-auto w-full max-w-[560px] rounded border border-border bg-bg" />
          </div>
        </div>
      </div>
      <ToolContent route="text-to-pdf" copy={copy} />
    </main>
  );
}
