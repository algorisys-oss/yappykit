import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/number-to-words';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { wordsFor } from '@core/maths/number-words';
import type { LetterCase } from '@core/finance/amount-words';
import copy from '../../catalogue/number-to-words/copy';

const CASES: ReadonlyArray<{ value: LetterCase | 'lower'; label: string }> = [
  { value: 'lower', label: 'lowercase' },
  { value: 'sentence', label: 'Sentence case' },
  { value: 'title', label: 'Title Case' },
  { value: 'upper', label: 'UPPER CASE' },
];

/** Number to Words (English only; see src/catalogue). */
export default function Tool() {
  useSeo('number-to-words', copy);
  const [text, setText] = createSignal('-1,250.75');
  const [and, setAnd] = createSignal(false);
  const [letterCase, setLetterCase] = createSignal<LetterCase | 'lower'>('lower');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    return [
      {
        rows: [{ label: 'In words', value: wordsFor(text(), { and: and(), letterCase: letterCase() }) }],
        note: 'Digits after the point are read one at a time, the way people say them aloud.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="number-to-words" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="number-words" compute={compute} empty="Type a number to see it in words.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="number-words-input" label="Number" value={text()} onInput={setText} inputMode="decimal" hint="Commas are fine. Up to 66 digits before the point." />
          <CalcSelect id="number-words-case" label="Letter case" value={letterCase()} onChange={setLetterCase} options={CASES} />
        </div>
        <label class="flex items-center gap-3 text-sm text-fg">
          <Switch checked={and()} onChange={setAnd} />
          Write "and" after hundred, the British way
        </label>
        <p class="m-0 text-xs text-muted">
          Writing a cheque or an invoice?{' '}
          <a href="/amount-in-words" class="text-accent underline">
            Amount in Words
          </a>{' '}
          adds the currency, the cents and the word "only".
        </p>
      </CalcTool>
      <ToolContent route="number-to-words" copy={copy} />
    </main>
  );
}
