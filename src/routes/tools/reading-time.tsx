import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { SegmentedControl } from '../../lib/zen';
import CountShell, { GoalNote, Stats, TargetInput, lastValue, n } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { READING_WPM, formatDuration, words } from '@core/text/analyze';
import { goalStatus } from '@core/text/goal';
import { SPEAKING_PACES, secondsAt, wordsIn } from '@core/text/timing';
import { Preview } from '../previews/reading-time';
import copy from '../../catalogue/reading-time/copy';

type Pace = (typeof SPEAKING_PACES)[number]['id'];

// The worked example from the article: a short wedding toast for a one-minute slot.
const EXAMPLE =
  'Good evening, everyone. For those who do not know me, I am Dev, and I have known Rohan since we were eleven, ' +
  'when he talked me into building a raft out of milk crates. It sank in four seconds. He said it was a successful test.\n\n' +
  'That is Rohan. He is the only person I know who can lose a race and call it research. So when he told me he had met ' +
  'someone who laughed at his jokes, I assumed she was being polite. Then I met Meera, and I realised she was laughing ' +
  'at him, which is far healthier.\n\n' +
  'Meera, thank you for making my best friend happier than I have ever seen him. Please raise your glasses to Rohan and Meera.';

const wordCount = lastValue((t: string) => words(t).length);

/** Reading Time (English only; see src/catalogue). */
export default function Tool() {
  useSeo('reading-time', copy);
  const [pace, setPace] = createSignal<Pace>('steady');
  const [slot, setSlot] = createSignal<number>();
  const wpm = () => SPEAKING_PACES.find((p) => p.id === pace())!.wpm;

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="reading-time" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="reading-time"
        example={EXAMPLE}
        headline={(t) => ({ value: formatDuration(secondsAt(wordCount(t), READING_WPM)), unit: 'to read' })}
        headlineNote={(t) => (
          <span>
            <span class="font-bold tabular-nums">{formatDuration(secondsAt(wordCount(t), wpm()))}</span> to say aloud at {n(wpm())} words a minute.
          </span>
        )}
        controls={
          <>
            <div>
              <p class="mb-1 text-sm font-medium" aria-hidden="true">
                Speaking pace
              </p>
              <SegmentedControl
                aria-label="Speaking pace"
                options={SPEAKING_PACES.map((p) => ({ value: p.id, label: p.label }))}
                value={pace()}
                onChange={setPace}
              />
            </div>
            <TargetInput id="reading-time-slot" label="Your time slot (minutes)" onChange={setSlot} hint="For a talk, toast or video. 1.5 is ninety seconds." fractional />
          </>
        }
      >
        {(text) => {
          const w = () => wordCount(text());
          const budget = () => (slot() ? wordsIn(slot()! * 60, wpm()) : undefined);
          return (
            <>
              <Show when={budget() !== undefined}>
                <section>
                  <h2 class="mb-2 text-base font-bold">Fitting your slot</h2>
                  <p class="m-0 text-sm text-fg">
                    {n(slot()!)} {slot() === 1 ? 'minute' : 'minutes'} at {n(wpm())} words a minute holds about {n(budget()!)} words. This text has {n(w())}.
                  </p>
                  <p class="m-0 mt-1 text-sm">
                    <GoalNote status={goalStatus(w(), { max: budget() })} one="word" many="words" empty="" />
                  </p>
                </section>
              </Show>

              <Stats
                label="More about this text"
                items={[
                  { value: n(w()), label: w() === 1 ? 'word' : 'words' },
                  { value: n(READING_WPM), label: 'words a minute, reading' },
                  { value: n(wpm()), label: 'words a minute, speaking' },
                ]}
              />

              <section>
                <h2 class="mb-2 text-base font-bold">At every pace</h2>
                <ul class="m-0 list-none divide-y divide-border rounded border border-border p-0">
                  <li class="flex justify-between gap-3 px-3 py-2 text-sm">
                    <span class="text-fg">Reading silently, {n(READING_WPM)} a minute</span>
                    <span class="font-mono text-fg">{formatDuration(secondsAt(w(), READING_WPM))}</span>
                  </li>
                  <For each={SPEAKING_PACES}>
                    {(p) => (
                      <li class="flex justify-between gap-3 px-3 py-2 text-sm">
                        <span class="text-fg">
                          Speaking, {p.label.toLowerCase()}, {n(p.wpm)} a minute
                        </span>
                        <span class="font-mono text-fg">{formatDuration(secondsAt(w(), p.wpm))}</span>
                      </li>
                    )}
                  </For>
                </ul>
              </section>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="reading-time" copy={copy} />
    </main>
  );
}
