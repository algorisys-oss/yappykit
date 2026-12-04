import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { CompoundInterestPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { compoundGrowth } from '@core/finance/compound';
import copy from '../../catalogue/compound-interest/copy';

const FREQUENCIES = [
  { value: '1', label: 'Yearly' },
  { value: '4', label: 'Quarterly' },
  { value: '12', label: 'Monthly' },
  { value: '365', label: 'Daily' },
] as const;

/** Compound Interest Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('compound-interest', copy);
  const [currency, setCurrency] = useCurrency();
  const [principal, setPrincipal] = createSignal('10,000');
  const [rate, setRate] = createSignal('5');
  const [years, setYears] = createSignal('10');
  const [perYear, setPerYear] = createSignal<string>('12');
  const [monthly, setMonthly] = createSignal('');

  const result = createMemo(() => {
    try {
      return compoundGrowth({
        principal: parseNumber(principal(), 'Starting amount', { min: 0 }),
        ratePct: parseNumber(rate(), 'Yearly interest rate', { min: -100, max: 1000 }),
        years: parseNumber(years(), 'Years', { min: 1 / 12, max: 200 }),
        perYear: Number(perYear()),
        monthly: parseOptional(monthly(), 'Monthly deposit', 0, { min: 0 }),
      });
    } catch (err) {
      return err as Error;
    }
  });

  const ok = () => {
    const r = result();
    return r instanceof Error ? null : r;
  };
  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const gain = r.deposited > 0 ? (r.interest / r.deposited) * 100 : 0;
    return [
      {
        rows: [
          { label: 'Final balance', value: money(r.balance) },
          { label: 'Total paid in', value: money(r.deposited) },
          { label: 'Interest earned', value: money(r.interest), hint: `${formatNumber(gain, 1)}% on top of what you paid in.` },
        ],
        note: 'Before tax, fees and inflation. An illustration, not financial advice.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="compound-interest" preview={CompoundInterestPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="compound" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="compound-principal" label="Starting amount" value={principal()} onInput={setPrincipal} inputMode="decimal" />
          <CalcField id="compound-rate" label="Yearly interest rate (%)" value={rate()} onInput={setRate} inputMode="decimal" />
          <CalcField id="compound-years" label="Years" value={years()} onInput={setYears} inputMode="decimal" />
          <CalcSelect id="compound-frequency" label="Interest added" value={perYear()} onChange={setPerYear} options={FREQUENCIES} />
          <CalcField
            id="compound-monthly"
            label="Monthly deposit (optional)"
            value={monthly()}
            onInput={setMonthly}
            inputMode="decimal"
            placeholder="0"
            hint="Added at the end of each month."
          />
          <CurrencySelect id="compound-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="compound-schedule"
            caption="Year by year"
            headers={['Year', 'Deposits', 'Interest', 'Balance']}
            rows={r().schedule.map((y) => [String(y.year), money(y.deposited), money(y.interest), money(y.balance)])}
          />
        )}
      </Show>
      <ToolContent route="compound-interest" copy={copy} />
    </main>
  );
}
