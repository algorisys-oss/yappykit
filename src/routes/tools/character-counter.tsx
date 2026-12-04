import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CountShell, { GoalNote, Stats, TargetInput, lastValue, n, plural } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { analyzeText } from '@core/text/analyze';
import { goalStatus } from '@core/text/goal';
import { PLATFORM_LIMITS, smsInfo } from '@core/text/limits';
import { Preview } from '../previews/character-counter';
import copy from '../../catalogue/character-counter/copy';

// The worked example from the article: a meta description that runs past 160.
const EXAMPLE =
  'Plan a weekend in Lisbon on a budget: where to stay in Alfama, which tram lines to ride, ' +
  'the free museums on Sunday mornings, and the bakeries locals actually queue at.';

const count = lastValue((t: string) => ({
  ...analyzeText(t),
  bytes: new TextEncoder().encode(t).length,
  sms: smsInfo(t),
}));

/** Character Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('character-counter', copy);
  const [limit, setLimit] = createSignal<number>();

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="character-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="character-counter"
        example={EXAMPLE}
        headline={(t) => {
          const c = count(t).characters;
          return { value: n(c), unit: c === 1 ? 'character' : 'characters' };
        }}
        headlineNote={(t) => (
          <GoalNote
            status={goalStatus(count(t).characters, { max: limit() })}
            one="character"
            many="characters"
            empty="Have a limit of your own? Type it below. The common ones are listed under the text."
          />
        )}
        controls={<TargetInput id="character-counter-limit" label="Your limit (characters)" onChange={setLimit} />}
      >
        {(text) => {
          const c = () => count(text());
          return (
            <>
              <Stats
                label="More about this text"
                items={[
                  { value: n(c().charactersNoSpaces), label: 'without spaces' },
                  { value: n(c().words), label: c().words === 1 ? 'word' : 'words' },
                  { value: n(c().lines), label: c().lines === 1 ? 'line' : 'lines' },
                  { value: n(c().bytes), label: 'bytes in UTF-8' },
                ]}
              />

              <section>
                <h2 class="mb-2 text-base font-bold">Against common limits</h2>
                <ul class="m-0 list-none divide-y divide-border rounded border border-border p-0">
                  <For each={PLATFORM_LIMITS}>
                    {(l) => {
                      const left = () => l.limit - c().characters;
                      return (
                        <li class="px-3 py-2">
                          <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                            <span class="text-sm text-fg">
                              {l.name} <span class="font-mono text-muted">{n(l.limit)}</span>
                            </span>
                            <span class={`font-mono text-sm ${left() < 0 ? 'font-bold text-danger' : 'text-fg'}`}>
                              {left() < 0 ? `${n(-left())} over` : `${n(left())} left`}
                            </span>
                          </div>
                          <Show when={l.note}>
                            <p class="m-0 mt-0.5 text-xs text-muted">{l.note}</p>
                          </Show>
                        </li>
                      );
                    }}
                  </For>
                </ul>
              </section>

              <section>
                <h2 class="mb-2 text-base font-bold">As a text message</h2>
                <p class="text-sm text-fg">
                  <Show when={c().sms.segments > 0} fallback="An empty message.">
                    {plural(c().sms.segments, 'message', 'messages')} in {c().sms.encoding}, with {n(c().sms.left)} characters left before the next one starts.
                  </Show>
                </p>
                <p class="mt-1 text-sm text-muted">
                  <Show
                    when={c().sms.culprit}
                    fallback="Plain GSM-7 text fits 160 characters in one message, or 153 in each part of a longer one. A few symbols such as € and { count as two."
                  >
                    {(ch) => (
                      <>
                        The character <span class="font-mono text-fg">{ch()}</span> is not in the GSM alphabet, so the whole message goes as UCS-2: 70 characters in one
                        message, 67 in each part of a longer one. Replace it to get the full 160 back.
                      </>
                    )}
                  </Show>
                </p>
              </section>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="character-counter" copy={copy} />
    </main>
  );
}
