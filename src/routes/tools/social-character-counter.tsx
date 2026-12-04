import { For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CountShell, { lastValue, n } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { countAll, graphemeLength, MAX_COUNTER_CHARS, NETWORKS } from '@core/social/networks';
import { capMessage } from '@core/social/cap';
import { Preview } from '../previews/social-character-counter';
import copy from '../../catalogue/social-character-counter/copy';

// The worked example from the article: fine on Threads, too long for X once the emoji are counted.
const EXAMPLE =
  'We just opened our second bakery, on Rua da Rosa in Lisbon! 🥐☕ Come by this Saturday from 8am: the first 50 visitors get a free pastel de nata. ' +
  'Menu and opening hours: https://example.com/lisbon/bairro-alto/opening-weekend-menu 🎉';

const count = lastValue((t: string) => (t.length > MAX_COUNTER_CHARS ? null : countAll(t)));

/** Social Media Character Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('social-character-counter', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="social-character-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="social-character-counter"
        label="Post"
        example={EXAMPLE}
        headline={(t) => {
          const c = graphemeLength(t);
          return { value: n(c), unit: c === 1 ? 'character' : 'characters' };
        }}
        headlineNote={(t) => {
          const all = count(t);
          if (!all || t === '') return <span class="text-muted">Type or paste a post to see where it fits.</span>;
          const over = all.filter((x) => x.used > x.limit);
          if (over.length === 0) return <span class="font-medium text-success">Fits all {NETWORKS.length} limits below.</span>;
          return (
            <span class="font-medium text-danger">
              Too long for {over.map((x) => `${x.name} (${n(x.used - x.limit)} over)`).join(', ')}.
            </span>
          );
        }}
      >
        {(text) => (
          <Show
            when={count(text())}
            fallback={
              <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {capMessage(text().length, MAX_COUNTER_CHARS)} The longest limit here is 5,000.
              </p>
            }
          >
            {(all) => (
              <section>
                <h2 class="mb-2 text-base font-bold">Against each network's limit</h2>
                <ul class="m-0 list-none divide-y divide-border rounded border border-border p-0">
                  <For each={all()}>
                    {(x) => {
                      const left = () => x.limit - x.used;
                      return (
                        <li class="px-3 py-2">
                          <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                            <span class="text-sm text-fg">
                              {x.name}{' '}
                              <span class="font-mono text-muted">
                                {n(x.used)} / {n(x.limit)}
                              </span>
                            </span>
                            <span class={`font-mono text-sm ${left() < 0 ? 'font-bold text-danger' : 'text-fg'}`}>
                              {left() < 0 ? `${n(-left())} over` : `${n(left())} left`}
                            </span>
                          </div>
                          <p class="m-0 mt-0.5 text-xs text-muted">{x.note}</p>
                        </li>
                      );
                    }}
                  </For>
                </ul>
                <p class="mt-2 text-xs text-muted">
                  Networks change their limits and how they count without notice. These were checked in December 2026; if a post is within a few
                  characters of a limit, check it in the app before you publish.
                </p>
              </section>
            )}
          </Show>
        )}
      </CountShell>

      <ToolContent route="social-character-counter" copy={copy} />
    </main>
  );
}
