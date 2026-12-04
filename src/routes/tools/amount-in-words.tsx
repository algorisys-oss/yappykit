import { createMemo, createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/amount-in-words';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { currencyForLocale } from '@core/calc/money';
import { AMOUNT_CURRENCIES, amountInWords, setCase, type LetterCase, type NumberSystem } from '@core/finance/amount-words';
import copy from '../../catalogue/amount-in-words/copy';

const SYSTEMS = [
  { value: 'international', label: 'International (thousand, million)' },
  { value: 'indian', label: 'Indian (lakh, crore)' },
] as const;

const CASES = [
  { value: 'sentence', label: 'Sentence case' },
  { value: 'title', label: 'Title Case' },
  { value: 'upper', label: 'UPPER CASE' },
] as const;

/** The browser language's currency when this tool writes it out, else dollars. */
function guessCurrency(): string {
  const code = typeof navigator === 'undefined' ? 'USD' : currencyForLocale(navigator.language ?? '');
  return AMOUNT_CURRENCIES.some((c) => c.code === code) ? code : 'USD';
}

/** Amount in Words, the cheque writer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('amount-in-words', copy);
  const [amount, setAmount] = createSignal('1,234.50');
  const [currency, setCurrency] = createSignal(guessCurrency());
  const [system, setSystem] = createSignal<NumberSystem>(currency() === 'INR' ? 'indian' : 'international');
  const [letterCase, setLetterCase] = createSignal<LetterCase>('sentence');
  const [and, setAnd] = createSignal(false);

  const result = createMemo(() => {
    try {
      return amountInWords(amount(), { currency: currency(), system: system(), and: and() });
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] | null {
    if (amount().trim() === '') return null;
    const r = result();
    if (r instanceof Error) throw r;
    const show = (s: string) => setCase(s, letterCase());
    const hasMinor = AMOUNT_CURRENCIES.find((c) => c.code === currency())?.minor != null;
    const rows: CalcRow[] = [{ label: 'In words', value: show(r.words) }];
    if (hasMinor) rows.push({ label: 'Cheque line', value: show(r.cheque), hint: 'The US style: the cents as a fraction of 100, after the words.' });
    rows.push({ label: 'Ending in "only"', value: show(r.only), hint: 'Common on Indian and British cheques. "Only" leaves no room to add words after it.' });
    return [{ rows }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="amount-in-words" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="amount-words" compute={compute} empty="Type an amount to see it in words.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="amount-words-amount" label="Amount" value={amount()} onInput={setAmount} inputMode="decimal" />
          <CalcSelect
            id="amount-words-currency"
            label="Currency"
            value={currency()}
            onChange={setCurrency}
            options={AMOUNT_CURRENCIES.map((c) => ({ value: c.code, label: `${c.code}, ${c.label}` }))}
          />
        </div>
        <CalcModes label="Number system" value={system()} onChange={setSystem} options={SYSTEMS} />
        <CalcSelect id="amount-words-case" label="Letter case" value={letterCase()} onChange={setLetterCase} options={CASES} />
        <label class="flex items-center gap-3 text-sm text-fg">
          <Switch checked={and()} onChange={setAnd} />
          Write "and" after hundred, the British way
        </label>
      </CalcTool>
      <ToolContent route="amount-in-words" copy={copy} />
    </main>
  );
}
