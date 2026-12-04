import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { Switch } from '../../lib/zen';
import CountShell, { Stats, dec, lastValue, n } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { analyzeText, formatDuration, topWords } from '@core/text/analyze';
import { splitSentences } from '@core/text/sentences';
import { lixBand, textProfile } from '@core/text/profile';
import { Preview } from '../previews/text-analyzer';
import copy from '../../catalogue/text-analyzer/copy';

// The worked example from the article: two product updates on the same change, plain and padded.
const EXAMPLE =
  'We changed how refunds work. You now get your money back in three days, not ten. ' +
  'You do not need to call us. Open your order, press Refund, and pick a reason. ' +
  'If the item was a gift, the refund goes to the person who paid.\n\n' +
  'In order to facilitate an improved customer experience, our organisation has implemented a comprehensive ' +
  'restructuring of the refund authorisation methodology, which consequently enables reimbursement processing ' +
  'within an accelerated timeframe of approximately three business days.';

const TOP = 15;

const stats = lastValue((t: string) => ({ ...analyzeText(t), sentences: splitSentences(t).length, profile: textProfile(t) }));

/** Text Analyzer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('text-analyzer', copy);
  const [skipCommon, setSkipCommon] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-analyzer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="text-analyzer"
        // Not plain "Text": the page's own star button is labelled "Star Text Analyzer".
        label="Text to analyze"
        example={EXAMPLE}
        headline={(t) => {
          const w = stats(t).words;
          return { value: n(w), unit: w === 1 ? 'word' : 'words' };
        }}
        headlineNote={(t) => {
          const lix = stats(t).profile.lix;
          return lix === null ? (
            <span class="text-muted">Paste some text to see how it reads.</span>
          ) : (
            <span>
              LIX <span class="font-bold tabular-nums">{n(lix)}</span>: {lixBand(lix)} to read. Explained below.
            </span>
          );
        }}
      >
        {(text) => {
          const s = () => stats(text());
          const p = () => s().profile;
          const top = createMemo(() => topWords(text(), { skipCommon: skipCommon(), limit: TOP }));
          const most = () => Math.max(1, top()[0]?.count ?? 1);
          return (
            <>
              <section>
                <h2 class="mb-2 text-base font-bold">Counts</h2>
                <Stats
                  label="Counts"
                  items={[
                    { value: n(s().characters), label: 'characters' },
                    { value: n(s().charactersNoSpaces), label: 'without spaces' },
                    { value: n(s().sentences), label: s().sentences === 1 ? 'sentence' : 'sentences' },
                    { value: n(s().paragraphs), label: s().paragraphs === 1 ? 'paragraph' : 'paragraphs' },
                    { value: n(s().lines), label: s().lines === 1 ? 'line' : 'lines' },
                    { value: n(p().uniqueWords), label: 'different words' },
                    { value: formatDuration(s().readingSeconds), label: 'to read' },
                    { value: formatDuration(s().speakingSeconds), label: 'to say aloud' },
                  ]}
                />
              </section>

              <section>
                <h2 class="mb-2 text-base font-bold">Averages</h2>
                <Stats
                  label="Averages"
                  items={[
                    { value: dec(p().averageSentenceWords), label: 'words per sentence' },
                    { value: dec(p().averageWordLength), label: 'letters per word' },
                    { value: dec(p().averageParagraphWords), label: 'words per paragraph' },
                    { value: `${n(p().words ? Math.round((p().longWords / p().words) * 100) : 0)}%`, label: 'of words over six letters' },
                    { value: `${n(Math.round(p().variety * 100))}%`, label: 'of words are different' },
                  ]}
                />
                <p class="mt-2 text-sm text-muted">
                  LIX adds the average words per sentence to the share of words over six letters.
                  <Show when={p().lix !== null}>
                    {' '}
                    Here that is {dec(p().averageSentenceWords)} + {dec(p().words ? (p().longWords / p().words) * 100 : 0)} = {n(p().lix ?? 0)}.
                  </Show>{' '}
                  Under 30 is very easy, 40 to 50 is typical of newspapers, and over 60 is dense technical or legal writing. The different-words share
                  falls as any text gets longer, so compare it only between texts of similar length.
                </p>
              </section>

              <Show when={top().length > 0 || s().words > 0}>
                <section>
                  <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
                    <h2 class="m-0 text-base font-bold">Most used words</h2>
                    <label class="flex items-center gap-3 text-sm text-fg">
                      <Switch checked={skipCommon()} onChange={setSkipCommon} />
                      Leave out words like "the" and "and"
                    </label>
                  </div>
                  <Show when={top().length > 0} fallback={<p class="m-0 text-sm text-muted">Only common words so far.</p>}>
                    <ol class="m-0 list-none space-y-1 p-0">
                      <For each={top()}>
                        {(w) => (
                          <li class="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                            <span class="truncate font-mono text-fg">{w.word}</span>
                            <span class="h-2 rounded bg-surface" aria-hidden="true">
                              <span class="block h-2 rounded bg-accent" style={{ width: `${(w.count / most()) * 100}%` }} />
                            </span>
                            <span class="font-mono text-muted">{n(w.count)}</span>
                          </li>
                        )}
                      </For>
                    </ol>
                  </Show>
                  <Show when={p().longestWord}>
                    <p class="mt-2 text-sm text-fg">
                      Longest word: <span class="font-mono">{p().longestWord}</span>
                    </p>
                  </Show>
                </section>
              </Show>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="text-analyzer" copy={copy} />
    </main>
  );
}
