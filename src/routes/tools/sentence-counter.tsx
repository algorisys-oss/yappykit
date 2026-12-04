import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { SegmentedControl } from '../../lib/zen';
import CountShell, { Stats, dec, lastValue, n, plural } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { sentenceStats, splitSentences } from '@core/text/sentences';
import { Preview } from '../previews/sentence-counter';
import copy from '../../catalogue/sentence-counter/copy';

type Limit = '20' | '25' | '30';

// The worked example from the article: a notice with one sentence that runs on.
const EXAMPLE =
  'Dr. Rao will see patients from 9 a.m. on Monday. ' +
  'The clinic is on the second floor, and because the lift in the east wing is being replaced this month, ' +
  'patients who cannot use the stairs should come in through the car park entrance on Mill Lane, ' +
  'where a member of staff will meet them and take them up in the goods lift. Please bring your letter.';

/** The split itself is listed up to here; the counts cover all of it. */
const MAX_LISTED = 200;

const split = lastValue(splitSentences);

/** Sentence Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sentence-counter', copy);
  const [limit, setLimit] = createSignal<Limit>('25');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sentence-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="sentence-counter"
        example={EXAMPLE}
        headline={(t) => {
          const c = split(t).length;
          return { value: n(c), unit: c === 1 ? 'sentence' : 'sentences' };
        }}
        controls={
          <div>
            <p class="mb-1 text-sm font-medium" aria-hidden="true">
              Flag sentences longer than
            </p>
            <SegmentedControl
              aria-label="Flag sentences longer than"
              options={[
                { value: '20', label: '20 words' },
                { value: '25', label: '25 words' },
                { value: '30', label: '30 words' },
              ]}
              value={limit()}
              onChange={setLimit}
            />
          </div>
        }
      >
        {(text) => {
          const s = createMemo(() => sentenceStats(text(), Number(limit())));
          return (
            <>
              <Stats
                label="More about these sentences"
                items={[
                  { value: dec(s().averageWords), label: 'words per sentence on average' },
                  { value: n(s().longest?.words ?? 0), label: 'words in the longest' },
                  { value: n(s().long.length), label: `over ${limit()} words` },
                ]}
              />

              <Show when={s().long.length > 0}>
                <section>
                  <h2 class="mb-2 text-base font-bold">Sentences over {limit()} words</h2>
                  <ol class="m-0 list-none space-y-2 p-0">
                    <For each={s().long.slice(0, MAX_LISTED)}>
                      {(x) => (
                        <li class="rounded border border-border px-3 py-2">
                          <p class="m-0 text-xs text-muted">
                            Sentence {n(x.n)}, <span class="font-bold text-danger">{plural(x.words, 'word', 'words')}</span>
                          </p>
                          <p class="m-0 mt-1 text-sm text-fg">{x.text}</p>
                        </li>
                      )}
                    </For>
                  </ol>
                </section>
              </Show>

              <Show when={split(text()).length > 0}>
                <details class="rounded border border-border px-3 py-2">
                  <summary class="cursor-pointer text-sm font-medium text-fg">See where each sentence was split</summary>
                  <ol class="mb-1 mt-2 space-y-1 ps-6 text-sm text-fg">
                    <For each={split(text()).slice(0, MAX_LISTED)}>{(x) => <li>{x}</li>}</For>
                  </ol>
                  <Show when={split(text()).length > MAX_LISTED}>
                    <p class="m-0 text-xs text-muted">The first {n(MAX_LISTED)} are listed. The counts above cover all of them.</p>
                  </Show>
                </details>
              </Show>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="sentence-counter" copy={copy} />
    </main>
  );
}
