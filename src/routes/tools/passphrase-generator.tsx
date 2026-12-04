import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/passphrase-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { crackTime, passphrase, PASSPHRASE_POOL } from '@core/words/generate';
import { drawBits, wordsForBits, PASSPHRASE_GOALS } from '@core/words/strength';
import copy from '../../catalogue/passphrase-generator/copy';

type Goal = keyof typeof PASSPHRASE_GOALS | 'custom';

const POOL = PASSPHRASE_POOL.length;

const GOALS: ReadonlyArray<{ value: Goal; label: string }> = [
  { value: 'account', label: 'An online account' },
  { value: 'master', label: 'A master password or encryption' },
  { value: 'custom', label: 'Choose the word count' },
];

const SEPARATORS = [
  { value: '-', label: 'Hyphen (word-word)' },
  { value: ' ', label: 'Space (word word)' },
  { value: '.', label: 'Dot (word.word)' },
  { value: '_', label: 'Underscore (word_word)' },
] as const;

type Separator = (typeof SEPARATORS)[number]['value'];

/** passphrase() deals at most 24 words. */
const MIN_WORDS = 3;
const MAX_WORDS = 24;

const YEARS = new Intl.NumberFormat('en', { maximumFractionDigits: 0, notation: 'compact' });

/** The offline guessing time, in plain words, from core's deliberately pessimistic rate. */
function crackText(bits: number): string {
  const { unit, value } = crackTime(bits);
  if (unit === 'instant') return 'A fast offline attack would find it in under a second.';
  if (unit === 'beyond') return 'At a trillion guesses a second, an offline attack would take far longer than the age of the universe.';
  const n = unit === 'year' && value >= 1e6 ? YEARS.format(value) : value.toLocaleString('en');
  return `At a trillion guesses a second, an offline attack would take about ${n} ${unit}${value === 1 ? '' : 's'} on average.`;
}

/**
 * Passphrase Generator (English only; see src/catalogue). The goal sets the
 * word count; the strength shown is the exact count for a draw without
 * repeats (core/words/strength), never the rounded figure.
 */
export default function Tool() {
  useSeo('passphrase-generator', copy);
  const [goal, setGoal] = createSignal<Goal>('account');
  const [custom, setCustom] = createSignal('6');
  const [separator, setSeparator] = createSignal<Separator>('-');
  const [capitalize, setCapitalize] = createSignal(false);
  const [addNumber, setAddNumber] = createSignal(false);

  const count = () => {
    const g = goal();
    return g === 'custom' ? clampInt(custom(), MIN_WORDS, MAX_WORDS, 6) : wordsForBits(PASSPHRASE_GOALS[g].bits, POOL);
  };

  function generate(): GeneratedOutput[] {
    const n = count();
    const p = passphrase({ count: n, separator: separator(), capitalize: capitalize(), addNumber: addNumber() });
    const bits = drawBits(POOL, n);
    const notes = [
      `${Math.floor(bits)} bits: ${n} different words, each drawn at random from ${POOL.toLocaleString('en')}. ${crackText(bits)}`,
    ];
    if (capitalize() || addNumber()) {
      notes.push(
        `Not counted in the bits: ${[capitalize() && 'the capital letters', addNumber() && 'the digit at the end'].filter(Boolean).join(' and ')}. They follow a pattern a guesser knows, and some sign-up forms demand them.`,
      );
    }
    return [{ label: 'Passphrase', text: p.text, rows: n > 10 ? 3 : 1, notes }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="passphrase-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="passphrase-generator">
        <GenerateTool
          id="passphrase"
          generate={generate}
          regenerateLabel="New passphrase"
          footnote="Made on this device with its secure random generator. Nothing is uploaded or kept."
        >
          <CalcModes label="What will it protect?" value={goal()} onChange={setGoal} options={GOALS} />
          <Show
            when={goal() === 'custom'}
            fallback={
              <p class="text-sm text-muted">
                {goal() === 'account'
                  ? `${count()} words, ${Math.floor(drawBits(POOL, count()))} bits: far more than a guesser gets to try against a site that limits login attempts. Not enough if a copy can be attacked offline; for that, choose the second goal.`
                  : `${count()} words, ${Math.floor(drawBits(POOL, count()))} bits: enough for a secret that can be attacked offline, such as a password manager or an encrypted file.`}
              </p>
            }
          >
            <Field id="passphrase-count" label="Words" hint={`From ${MIN_WORDS} to ${MAX_WORDS}. Each word adds about ${Math.log2(POOL).toFixed(1)} bits.`}>
              <input
                id="passphrase-count"
                type="number"
                min={MIN_WORDS}
                max={MAX_WORDS}
                inputMode="numeric"
                value={custom()}
                onInput={(e) => setCustom(e.currentTarget.value)}
                aria-describedby="passphrase-count-hint"
                class={`${inputClass} sm:max-w-40`}
              />
            </Field>
          </Show>
          <div class="grid gap-4 sm:grid-cols-2">
            <CalcSelect id="passphrase-separator" label="Between words" value={separator()} onChange={setSeparator} options={SEPARATORS} />
          </div>
          <div class="flex flex-wrap gap-x-6 gap-y-3">
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={capitalize()} onChange={setCapitalize} />
              Capital first letters
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={addNumber()} onChange={setAddNumber} />
              Add a digit at the end
            </label>
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="passphrase-generator" copy={copy} />
    </main>
  );
}
