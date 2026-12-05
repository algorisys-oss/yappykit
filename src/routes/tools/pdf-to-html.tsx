import { createSignal, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfFileInput } from '../../components/PdfPage';
import { GhostButton, download, useCopy } from '../../components/DesignControls';
import MarkdownView from '../../components/MarkdownView';
import { Preview } from '../previews/pdf-to-html';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { openPdf, pageItems, PdfPasswordError } from '@core/pdf/view/pdfjs';
import { documentToHtml, type HtmlResult } from '@core/pdf/view/html';
import type { TextItem } from '@core/pdf/text-layout';
import copy from '../../catalogue/pdf-to-html/copy';

/**
 * PDF to HTML (English only; see src/catalogue).
 *
 * Picking the file is the action: there is nothing to decide before the
 * result exists. The structure is rebuilt from the text layer's geometry by
 * core/pdf/view/html; the preview is that same HTML, shown through the site's
 * sanitising Markdown view, so what is seen is what downloads.
 */

type View = 'preview' | 'code';

const PASSWORD = 'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then try again.';
const FAILED = 'This file could not be read as a PDF. It may be damaged, or not a PDF at all.';

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const stem = (name: string) => name.replace(/\.pdf$/i, '');

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-to-html', copy);

  const [name, setName] = createSignal('');
  const [result, setResult] = createSignal<HtmlResult | null>(null);
  const [pages, setPages] = createSignal(0);
  const [progress, setProgress] = createSignal(0);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [view, setView] = createSignal<View>('preview');
  const { copied, copy: copyText } = useCopy();
  let generation = 0;
  onCleanup(() => generation++);

  async function read(file: File) {
    const mine = ++generation;
    setName(file.name);
    setResult(null);
    setError('');
    setProgress(0);
    setBusy(true);
    try {
      const pdf = await openPdf(file);
      try {
        const all: TextItem[][] = [];
        for (let i = 1; i <= pdf.doc.numPages; i++) {
          if (mine !== generation) return;
          all.push(await pageItems(pdf.doc, i));
          setProgress(i / pdf.doc.numPages);
        }
        if (mine !== generation) return;
        setPages(all.length);
        setResult(documentToHtml(all, stem(file.name)));
      } finally {
        pdf.close();
      }
    } catch (err) {
      if (mine === generation) setError(err instanceof PdfPasswordError ? PASSWORD : FAILED);
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  usePasteFiles(isPdf, (files) => void read(files[0]!));

  const body = () => {
    const html = result()?.html ?? '';
    return html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  };
  const scanned = () => {
    const r = result();
    return !!r && r.emptyPages.length === pages();
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-to-html" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <PdfFileInput id="pdf-to-html-file" onFile={(f) => void read(f)} hint="Or paste one with Ctrl+V. The PDF is read in this tab and is not uploaded." />

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Reading page text… {Math.round(progress() * 100)}%</p>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === PASSWORD}>
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </Show>
          </p>
        </Show>

        <Show when={scanned()}>
          <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
            This PDF has no text inside it. It is almost certainly a scan, where each page is a picture of text, so there is nothing to turn into HTML.
            Reading words out of a picture (OCR) is not something this site does.
          </p>
        </Show>

        <Show when={result() && !scanned() ? result() : null}>
          {(r) => (
            <div class="space-y-4">
              <p class="text-sm text-fg" role="status">
                {plural(pages(), 'page', 'pages')} · {plural(r().headings, 'heading', 'headings')} · {plural(r().paragraphs, 'paragraph', 'paragraphs')}
              </p>
              <Show when={r().emptyPages.length > 0}>
                <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  {r().emptyPages.length === 1
                    ? `Page ${r().emptyPages[0]} has no text. It may be blank or scanned, and appears in the HTML as an empty section with a comment.`
                    : `Pages ${r().emptyPages.join(', ')} have no text. They may be blank or scanned, and appear in the HTML as empty sections with a comment.`}
                </p>
              </Show>
              <SegmentedControl
                aria-label="Show"
                options={[
                  { value: 'preview' as const, label: 'Preview' },
                  { value: 'code' as const, label: 'HTML code' },
                ]}
                value={view()}
                onChange={setView}
              />
              <Show
                when={view() === 'code'}
                fallback={
                  <div class="max-h-[32rem] overflow-auto rounded border border-border bg-surface p-4">
                    <MarkdownView html={body()} label="HTML preview" />
                  </div>
                }
              >
                <textarea
                  readOnly
                  aria-label="HTML code"
                  spellcheck={false}
                  class="box-border h-96 w-full rounded border border-border bg-surface p-3 font-mono text-xs text-fg"
                  value={r().html}
                />
              </Show>
              <div class="flex flex-wrap gap-2">
                <Button onClick={() => download(r().html, `${stem(name())}.html`, 'text/html;charset=utf-8')}>Download .html</Button>
                <GhostButton onClick={() => void copyText('html', r().html)}>{copied() === 'html' ? 'Copied' : 'Copy HTML'}</GhostButton>
              </div>
              <p class="text-xs text-muted">Only the text comes across. Layout, images, tables, links and colours are not reproduced.</p>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="pdf-to-html" copy={copy} />
    </main>
  );
}
