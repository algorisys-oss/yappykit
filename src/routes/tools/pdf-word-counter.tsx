import { For, Show } from 'solid-js';
import PdfInspectTool from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-word-counter';
import { pdfToText, PdfPasswordError } from '@core/pdf/to-text';
import { ENCRYPTED } from '@core/pdf/inspect/protocol';
import { pageList, wordStats, type WordStats } from '@core/pdf/inspect/format';
import { formatDuration } from '@core/text/analyze';
import copy from '../../catalogue/pdf-word-counter/copy';

/**
 * PDF Word Counter (English only; see src/catalogue). pdf.js reads the text
 * layer in its own worker (core/pdf/to-text), and the count uses the same word
 * rule as the site's word counter. A page with no text layer is named rather
 * than silently counted as zero, because it is usually a scan.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

async function count(file: File, signal: AbortSignal): Promise<WordStats> {
  try {
    return wordStats(await pdfToText(file, undefined, signal));
  } catch (err) {
    if (err instanceof PdfPasswordError) throw new Error(ENCRYPTED);
    throw err;
  }
}

export default function Tool() {
  return (
    <PdfInspectTool<WordStats> tool="pdf-word-counter" copy={copy} preview={Preview} run={count} busyText="Reading the text on each page…">
      {(s) => (
        <div class="space-y-6">
          <Show
            when={s.words > 0}
            fallback={
              <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
                No words found on any of the {plural(s.pages, 'page')}. This PDF has no text inside it: it is almost certainly a
                scan or photos of pages, where each page is a picture of text. Reading words out of a picture (OCR) is not
                something this site does.
              </p>
            }
          >
            <div class="rounded border border-border bg-surface p-4" role="status">
              <p class="text-2xl font-semibold text-fg">{plural(s.words, 'word')}</p>
              <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt class="text-muted">Characters</dt>
                  <dd class="font-mono text-fg">{s.characters.toLocaleString('en')}</dd>
                </div>
                <div>
                  <dt class="text-muted">Without spaces</dt>
                  <dd class="font-mono text-fg">{s.charactersNoSpaces.toLocaleString('en')}</dd>
                </div>
                <div>
                  <dt class="text-muted">Pages</dt>
                  <dd class="font-mono text-fg">{s.pages.toLocaleString('en')}</dd>
                </div>
                <div>
                  <dt class="text-muted">Reading time</dt>
                  <dd class="font-mono text-fg">{formatDuration(s.readingSeconds)}</dd>
                </div>
              </dl>
            </div>

            <Show when={s.emptyPages.length > 0}>
              <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                {s.emptyPages.length === 1 ? `Page ${s.emptyPages[0]} has` : `Pages ${pageList(s.emptyPages)} have`} no text. A
                page like that is blank, or it is a picture of text, such as a scan, whose words cannot be counted here.
              </p>
            </Show>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">Words per page</h2>
              <ol class="divide-y divide-border rounded border border-border">
                <For each={s.perPage}>
                  {(p) => (
                    <li class="flex justify-between px-3 py-2 text-sm">
                      <span class="text-fg">Page {p.page}</span>
                      <span class={`font-mono ${p.words ? 'text-fg' : 'text-muted'}`}>{p.words ? plural(p.words, 'word') : 'No text'}</span>
                    </li>
                  )}
                </For>
              </ol>
            </section>
          </Show>
        </div>
      )}
    </PdfInspectTool>
  );
}
