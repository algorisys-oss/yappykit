import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/inflation-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { futureCost, purchasingPower } from '@core/finance/inflation';
import copy from '../../catalogue/inflation-calculator/copy';

/** Inflation Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('inflation-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [amount, setAmount] = createSignal('100');
  const [rate, setRate] = createSignal('3');
  const [years, setYears] = createSignal('10');

  const result = createMemo(() => {
    try {
      return {
        amount: parseNumber(amount(), 'Amount', { min: 0 }),
        rate: parseNumber(rate(), 'Yearly inflation rate', { min: -50, max: 1000 }),
        years: parseNumber(years(), 'Years', { min: 0, max: 100, integer: true }),
      };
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
    const later = futureCost(r.amount, r.rate, r.years);
    const now = purchasingPower(r.amount, r.rate, r.years);
    const lost = (1 - purchasingPower(1, r.rate, r.years)) * 100;
    const span = `${formatNumber(r.years, 0)} year${r.years === 1 ? '' : 's'}`;
    return [
      {
        rows: [
          { label: `Cost in ${span}`, value: money(later), hint: `What costs ${money(r.amount)} today, if prices rise ${formatNumber(r.rate, 2)}% a year.` },
          { label: `${money(r.amount)} in ${span}, in today's money`, value: money(now), hint: 'What that sum will buy, priced today.' },
          { label: lost >= 0 ? 'Buying power lost' : 'Buying power gained', value: `${formatNumber(Math.abs(lost), 2)}%` },
        ],
        note: 'Uses the one steady rate you enter. Real inflation changes from year to year, and from one kind of spending to another.',
      },
    ];
  }

  const rows = (r: NonNullable<ReturnType<typeof ok>>) =>
    Array.from({ length: r.years }, (_, i) => [String(i + 1), money(futureCost(r.amount, r.rate, i + 1)), money(purchasingPower(r.amount, r.rate, i + 1))]);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="inflation-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="inflation" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="inflation-amount" label="Amount" value={amount()} onInput={setAmount} inputMode="decimal" hint="A price today, or a sum you will have later." />
          <CalcField
            id="inflation-rate"
            label="Yearly inflation rate (%)"
            value={rate()}
            onInput={setRate}
            inputMode="decimal"
            hint="Your own estimate. Central banks often aim for about 2%."
          />
          <CalcField id="inflation-years" label="Years" value={years()} onInput={setYears} inputMode="numeric" />
          <CurrencySelect id="inflation-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok() && ok()!.years > 0 ? ok() : null}>
        {(r) => (
          <CalcTable
            id="inflation-schedule"
            caption="Year by year"
            headers={['Year', 'Cost of the amount', 'Amount in today\'s money']}
            rows={rows(r())}
          />
        )}
      </Show>
      <ToolContent route="inflation-calculator" copy={copy} />
    </main>
  );
}
