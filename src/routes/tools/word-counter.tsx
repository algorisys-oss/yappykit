import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CountShell, { GoalNote, Stats, TargetInput, lastValue, n } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { analyzeText, formatDuration } from '@core/text/analyze';
import { splitSentences } from '@core/text/sentences';
import { goalStatus } from '@core/text/goal';
import { Preview } from '../previews/word-counter';
import copy from '../../catalogue/word-counter/copy';

// The worked example from the article: a 100-word answer pasted with its prompt, which counts too.
const EXAMPLE =
  'Describe a time you changed your mind.\n\n' +
  'Last spring I argued that our school should ban phones in class. I sent a survey to 212 students and expected them to agree with me. ' +
  'They did not. Most said they used their phones to check the timetable, look up words and tell parents about pickups.\n\n' +
  'So I rewrote my proposal. Instead of a ban, I asked for phone-free tests and a basket by the door during exams. ' +
  'The student council passed it in one meeting, and I learned to ask before I decide.';

const count = lastValue((t: string) => {
  const a = analyzeText(t);
  return { ...a, sentences: splitSentences(t).length };
});

/** Word Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('word-counter', copy);
  const [min, setMin] = createSignal<number>();
  const [max, setMax] = createSignal<number>();

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="word-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="word-counter"
        example={EXAMPLE}
        headline={(t) => {
          const w = count(t).words;
          return { value: n(w), unit: w === 1 ? 'word' : 'words' };
        }}
        headlineNote={(t) => (
          <GoalNote
            status={goalStatus(count(t).words, { min: min(), max: max() })}
            one="word"
            many="words"
            empty="Set a word goal below to see how far you have to go."
          />
        )}
        controls={
          <>
            <TargetInput id="word-counter-min" label="At least (words)" onChange={setMin} />
            <TargetInput id="word-counter-max" label="At most (words)" onChange={setMax} hint="Leave either one empty." />
          </>
        }
      >
        {(text) => (
          <Stats
            label="More about this text"
            items={[
              { value: n(count(text()).characters), label: 'characters' },
              { value: n(count(text()).charactersNoSpaces), label: 'without spaces' },
              { value: n(count(text()).sentences), label: count(text()).sentences === 1 ? 'sentence' : 'sentences' },
              { value: n(count(text()).paragraphs), label: count(text()).paragraphs === 1 ? 'paragraph' : 'paragraphs' },
              { value: formatDuration(count(text()).readingSeconds), label: 'to read' },
              { value: formatDuration(count(text()).speakingSeconds), label: 'to say aloud' },
            ]}
          />
        )}
      </CountShell>

      <ToolContent route="word-counter" copy={copy} />
    </main>
  );
}
