import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { SegmentedControl } from '../../lib/zen';
import CountShell, { Stats, dec, n, plural } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { analyzeText } from '@core/text/analyze';
import { paragraphStats, type ParagraphMode } from '@core/text/paragraphs';
import { Preview } from '../previews/paragraph-counter';
import copy from '../../catalogue/paragraph-counter/copy';

// The worked example from the article: a cover letter with one paragraph that does too much.
const EXAMPLE =
  'Dear Ms. Okafor,\n\n' +
  'I am applying for the junior data analyst role advertised on your careers page.\n\n' +
  'For the past two years I have run the weekly sales report at a regional grocery chain. I rebuilt it in SQL, ' +
  'which cut the time it takes from a day to an hour. I also trained four store managers to read it, wrote the ' +
  'guide they still use, and set up an alert for stock that sells out before noon. Before that I studied ' +
  'economics, where my final project modelled bus ridership across the city.\n\n' +
  'I would welcome the chance to talk about the role.\n\n' +
  'Yours sincerely,\nAmara Diallo';

/** Paragraphs are listed up to here; the counts cover all of them. */
const MAX_LISTED = 200;

const preview = (text: string) => {
  const first = text.replace(/\s+/g, ' ');
  return first.length > 70 ? `${first.slice(0, 70).trimEnd()}…` : first;
};

/** Paragraph Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('paragraph-counter', copy);
  const [mode, setMode] = createSignal<ParagraphMode>('blank-line');
  // The headline and the body both need the count; this keeps it to one pass per change.
  let last: { text: string; mode: ParagraphMode; stats: ReturnType<typeof paragraphStats> } | undefined;
  const stats = (text: string) => {
    const m = mode();
    if (!last || last.text !== text || last.mode !== m) last = { text, mode: m, stats: paragraphStats(text, m) };
    return last.stats;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="paragraph-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="paragraph-counter"
        example={EXAMPLE}
        headline={(t) => {
          const c = stats(t).count;
          return { value: n(c), unit: c === 1 ? 'paragraph' : 'paragraphs' };
        }}
        controls={
          <div>
            <p class="mb-1 text-sm font-medium" aria-hidden="true">
              A new paragraph starts at
            </p>
            <SegmentedControl
              aria-label="A new paragraph starts at"
              options={[
                { value: 'blank-line', label: 'A blank line' },
                { value: 'line-break', label: 'Every line break' },
              ]}
              value={mode()}
              onChange={setMode}
            />
          </div>
        }
      >
        {(text) => {
          const s = () => stats(text());
          const lines = createMemo(() => analyzeText(text()).nonEmptyLines);
          const widest = () => Math.max(1, s().longest?.words ?? 1);
          return (
            <>
              <Show when={mode() === 'blank-line' && s().count === 1 && lines() > 1}>
                <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                  This text has {n(lines())} lines but no blank line between them, so it counts as one paragraph. Text copied from Word, Google Docs or an
                  email often looks like this. If each line is meant to be a paragraph, choose Every line break above.
                </p>
              </Show>

              <Stats
                label="More about these paragraphs"
                items={[
                  { value: dec(s().averageWords), label: 'words per paragraph on average' },
                  { value: n(s().longest?.words ?? 0), label: 'words in the longest' },
                  { value: n(s().list.reduce((a, p) => a + p.sentences, 0)), label: 'sentences in all' },
                ]}
              />

              <Show when={s().count > 0}>
                <section>
                  <h2 class="mb-2 text-base font-bold">Paragraph by paragraph</h2>
                  <ol class="m-0 list-none divide-y divide-border rounded border border-border p-0">
                    <For each={s().list.slice(0, MAX_LISTED)}>
                      {(p) => (
                        <li class="px-3 py-2">
                          <div class="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-muted">
                            <span>Paragraph {n(p.n)}</span>
                            <span class={p.n === s().longest?.n && s().count > 1 ? 'font-bold text-fg' : ''}>
                              {plural(p.words, 'word', 'words')}, {plural(p.sentences, 'sentence', 'sentences')}
                            </span>
                          </div>
                          <div class="mt-1 h-1.5 rounded bg-surface" aria-hidden="true">
                            <div class="h-1.5 rounded bg-accent" style={{ width: `${(p.words / widest()) * 100}%` }} />
                          </div>
                          <p class="m-0 mt-1 break-words text-sm text-fg">{preview(p.text)}</p>
                        </li>
                      )}
                    </For>
                  </ol>
                  <Show when={s().count > MAX_LISTED}>
                    <p class="mt-1 text-xs text-muted">The first {n(MAX_LISTED)} are listed. The counts above cover all of them.</p>
                  </Show>
                </section>
              </Show>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="paragraph-counter" copy={copy} />
    </main>
  );
}
