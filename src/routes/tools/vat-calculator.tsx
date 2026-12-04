import { createMemo, createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/vat-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { addVat, removeVat } from '@core/finance/vat';
import copy from '../../catalogue/vat-calculator/copy';

type Mode = 'add' | 'remove';

const MODES = [
  { value: 'add', label: 'Price without VAT' },
  { value: 'remove', label: 'Price with VAT' },
] as const;

/** Quick picks only. Rates change by country and by product, so any rate can be typed. */
const PRESETS = ['5', '10', '15', '18', '19', '20', '21', '23'];

/** How many decimals the currency pays in: 2 for dollars, 0 for yen. VAT is rounded to that. */
const decimalsFor = (code: string) => new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits ?? 2;

/** VAT Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('vat-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('add');
  const [amount, setAmount] = createSignal('100');
  const [rate, setRate] = createSignal('20');

  const amountLabel = () => (mode() === 'add' ? 'Price without VAT' : 'Price including VAT');

  const result = createMemo(() => {
    try {
      const value = parseNumber(amount(), amountLabel(), { min: 0 });
      const pct = parseNumber(rate(), 'VAT rate', { min: 0, max: 100 });
      const places = decimalsFor(currency());
      return mode() === 'add' ? addVat(value, pct, places) : removeVat(value, pct, places);
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const money = (n: number) => formatMoney(n, currency());
    const pct = formatNumber(r.ratePct, 4);
    return [
      {
        rows: [
          { label: 'Net price (without VAT)', value: money(r.net) },
          {
            label: `VAT at ${pct}%`,
            value: money(r.vat),
            hint: `That is ${formatNumber(r.shareOfGross * 100, 2)}% of the price with VAT, which is why removing VAT is not the same as taking ${pct}% off.`,
          },
          { label: 'Gross price (with VAT)', value: money(r.gross) },
        ],
        note:
          mode() === 'remove'
            ? `Net = gross ÷ ${formatNumber(1 + r.ratePct / 100, 6)}. The net is rounded and the VAT is the difference, so the two always add up to the price you typed.`
            : 'The VAT is rounded to the smallest coin, half up, and added to the net price.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="vat-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="vat" compute={compute}>
        <CalcModes label="The price you have" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="vat-amount" label={amountLabel()} value={amount()} onInput={setAmount} inputMode="decimal" />
          <CalcField id="vat-rate" label="VAT rate (%)" value={rate()} onInput={setRate} inputMode="decimal" hint="Any rate works. Use the reduced rate if your product has one." />
        </div>
        <div role="group" aria-label="Common VAT rates" class="flex flex-wrap gap-2">
          <For each={PRESETS}>
            {(p) => (
              <button
                type="button"
                onClick={() => setRate(p)}
                aria-pressed={rate().trim() === p}
                class={`inline-flex min-h-11 items-center rounded border px-3 text-sm font-medium text-fg transition hover:border-accent ${rate().trim() === p ? 'border-accent bg-accent-soft' : 'border-border bg-transparent'}`}
              >
                {p}%
              </button>
            )}
          </For>
        </div>
        <CurrencySelect id="vat-currency" value={currency()} onChange={setCurrency} />
      </CalcTool>
      <ToolContent route="vat-calculator" copy={copy} />
    </main>
  );
}
