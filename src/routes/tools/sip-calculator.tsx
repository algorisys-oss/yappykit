import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/sip-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { sipFutureValue } from '@core/finance/sip';
import copy from '../../catalogue/sip-calculator/copy';

/** SIP Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sip-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [monthly, setMonthly] = createSignal('5,000');
  const [rate, setRate] = createSignal('12');
  const [years, setYears] = createSignal('10');

  const result = createMemo(() => {
    try {
      return sipFutureValue({
        monthly: parseNumber(monthly(), 'Monthly investment', { min: 0 }),
        ratePct: parseNumber(rate(), 'Expected yearly return', { min: -50, max: 100 }),
        years: parseNumber(years(), 'Years', { min: 1 / 12, max: 100 }),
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
    return [
      {
        rows: [
          { label: 'Expected value', value: money(r.value) },
          { label: 'Total invested', value: money(r.invested) },
          {
            label: r.gain < 0 ? 'Estimated loss' : 'Estimated gain',
            value: money(r.gain),
            hint: r.invested > 0 ? `${formatNumber((r.gain / r.invested) * 100, 1)}% on top of what you put in.` : undefined,
          },
        ],
        note: 'Assumes the same return every month, which no fund delivers. Before tax, exit loads and fees. An illustration, not financial advice.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sip-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="sip" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="sip-monthly" label="Monthly investment" value={monthly()} onInput={setMonthly} inputMode="decimal" />
          <CalcField
            id="sip-rate"
            label="Expected yearly return (%)"
            value={rate()}
            onInput={setRate}
            inputMode="decimal"
            hint="A guess, not a promise. Past returns do not repeat on schedule."
          />
          <CalcField id="sip-years" label="Years" value={years()} onInput={setYears} inputMode="decimal" />
          <CurrencySelect id="sip-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="sip-schedule"
            caption="Year by year"
            headers={['Year', 'Invested', 'Value']}
            rows={r().schedule.map((y) => [String(y.year), money(y.invested), money(y.value)])}
          />
        )}
      </Show>
      <ToolContent route="sip-calculator" copy={copy} />
    </main>
  );
}
