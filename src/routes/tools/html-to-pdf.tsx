import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import SandboxFrame, { type SandboxApi } from '../../components/SandboxFrame';
import { HtmlToPdfPreview } from '../playground-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildSrcdoc, SANDBOX_FLAGS } from '@core/playground/srcdoc';
import copy from '../../catalogue/html-to-pdf/copy';

type Paper = 'A4' | 'letter';
type Orientation = 'portrait' | 'landscape';
type Margin = 'normal' | 'narrow' | 'none';

const MARGINS: Record<Margin, string> = { normal: '15mm', narrow: '8mm', none: '0' };

const START = `<style>
  body { font: 11pt/1.5 Georgia, serif; }
  h1 { margin-top: 0; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid currentColor; padding: 4px 8px; text-align: left; }
  .total { break-before: page; }
</style>
<h1>Invoice 2041</h1>
<p>Paste your own HTML here. The preview below is what gets printed.</p>
<table>
  <tr><th>Item</th><th>Hours</th><th>Amount</th></tr>
  <tr><td>Design</td><td>6</td><td>480.00</td></tr>
  <tr><td>Build</td><td>10</td><td>800.00</td></tr>
</table>
<p class="total">This paragraph starts page 2, because of break-before: page.</p>`;

let runs = 0;

/**
 * HTML to PDF (English only; see src/catalogue).
 *
 * The PDF is made by the browser's own print engine: the HTML renders in a
 * sandboxed, no-network frame (core/playground/srcdoc, print flags), and Save
 * as PDF asks that frame to call window.print(). Printing the frame rather
 * than this page means the site's header and the editor stay out of the PDF.
 * Page size, orientation and margins become an @page rule placed before the
 * visitor's own CSS, so an @page of theirs still wins.
 */
export default function Tool() {
  useSeo('html-to-pdf', copy);
  const [source, setSource] = createSignal(START);
  const [paper, setPaper] = createSignal<Paper>('A4');
  const [orientation, setOrientation] = createSignal<Orientation>('portrait');
  const [margin, setMargin] = createSignal<Margin>('normal');
  const [blocked, setBlocked] = createSignal<string[]>([]);
  const [left, setLeft] = createSignal(false);
  const [fileError, setFileError] = createSignal('');
  let api: SandboxApi | undefined;

  const doc = createMemo(() => {
    const token = `pdf-${++runs}`;
    // print-color-adjust keeps background colours, so the PDF matches the preview.
    const page = `@page { size: ${paper()} ${orientation()}; margin: ${MARGINS[margin()]}; }\n:root { -webkit-print-color-adjust: exact; print-color-adjust: exact; }`;
    return { token, ...buildSrcdoc({ html: source(), css: '', js: '', token, print: { page } }) };
  });

  createEffect(on(doc, () => {
    setBlocked([]);
    setLeft(false);
  }));

  async function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    try {
      setSource(await file.text());
      setFileError('');
    } catch {
      setFileError(`Could not read ${file.name}.`);
    }
  }

  return (
    <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <ToolHero title={copy.heroTitle} tool="html-to-pdf" preview={HtmlToPdfPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 grid gap-6 lg:grid-cols-2">
        <section class="min-w-0 space-y-5" aria-label="HTML">
          <div>
            <label class="mb-2 block text-sm font-medium" for="pdf-file">Open an HTML file</label>
            <input
              id="pdf-file"
              type="file"
              accept=".html,.htm,text/html"
              onChange={(e) => void onPick(e)}
              class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
            />
            <Show when={fileError()}>
              <p class="mt-2 text-sm text-fg" role="alert">{fileError()}</p>
            </Show>
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="pdf-source">Or paste HTML</label>
            <textarea
              id="pdf-source"
              rows="16"
              spellcheck={false}
              value={source()}
              onInput={(e) => setSource(e.currentTarget.value)}
              class="box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
            />
          </div>
          <div class="flex flex-wrap gap-4">
            <div>
              <p class="mb-2 text-sm font-medium">Paper</p>
              <SegmentedControl
                aria-label="Paper"
                options={[{ value: 'A4', label: 'A4' }, { value: 'letter', label: 'US Letter' }]}
                value={paper()}
                onChange={setPaper}
              />
            </div>
            <div>
              <p class="mb-2 text-sm font-medium">Orientation</p>
              <SegmentedControl
                aria-label="Orientation"
                options={[{ value: 'portrait', label: 'Portrait' }, { value: 'landscape', label: 'Landscape' }]}
                value={orientation()}
                onChange={setOrientation}
              />
            </div>
            <div>
              <p class="mb-2 text-sm font-medium">Margins</p>
              <SegmentedControl
                aria-label="Margins"
                options={[{ value: 'normal', label: 'Normal' }, { value: 'narrow', label: 'Narrow' }, { value: 'none', label: 'None' }]}
                value={margin()}
                onChange={setMargin}
              />
            </div>
          </div>
        </section>

        <section class="min-w-0 space-y-4" aria-label="Preview">
          <SandboxFrame
            srcdoc={doc().html}
            token={doc().token}
            sandbox={SANDBOX_FLAGS.print}
            title="Your HTML, as it will print"
            class="h-[32rem] w-full rounded border border-border bg-bg"
            api={(a) => (api = a)}
            onConsole={(e) => {
              if (e.text.startsWith('Blocked by the sandbox')) setBlocked((all) => (all.includes(e.text) ? all : [...all, e.text]));
            }}
            onLeft={() => setLeft(true)}
          />
          <div class="flex flex-wrap items-center gap-3">
            <Button onClick={() => api?.print()} disabled={!source().trim() || left()}>
              Save as PDF
            </Button>
            <span class="text-xs text-muted">Opens your browser’s print dialog. Choose “Save as PDF” as the printer.</span>
          </div>
          <Show when={left()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              A script in this HTML tried to load another page, so the preview was stopped. Remove the redirect and edit the HTML to try again.
            </p>
          </Show>
          <Show when={blocked().length > 0}>
            <div class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
              <p class="m-0 font-medium">Some resources were not loaded, so they will be missing from the PDF:</p>
              <ul class="mb-0 mt-2 ps-5 font-mono text-xs">
                <For each={blocked().slice(0, 8)}>{(b) => <li class="break-all">{b}</li>}</For>
              </ul>
              <p class="mb-0 mt-2">This page never fetches anything. Put CSS in a style tag and images in as data: URLs.</p>
            </div>
          </Show>
        </section>
      </div>

      <ToolContent route="html-to-pdf" copy={copy} />
    </main>
  );
}
