import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/revenue-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { growthForTarget, projectRevenue } from '@core/finance/revenue';
import copy from '../../catalogue/revenue-calculator/copy';

/** Ten years by month is as far as a steady growth rate is worth drawing out. */
const MAX_MONTHS = 120;

/** Revenue Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('revenue-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [price, setPrice] = createSignal('25');
  const [units, setUnits] = createSignal('400');
  const [growth, setGrowth] = createSignal('5');
  const [months, setMonths] = createSignal('12');
  const [target, setTarget] = createSignal('');

  const result = createMemo(() => {
    try {
      const monthly = parseNumber(price(), 'Price per unit', { min: 0 }) * parseNumber(units(), 'Units sold per month', { min: 0 });
      const span = parseNumber(months(), 'Months to project', { min: 1, max: MAX_MONTHS, integer: true });
      const goal = parseOptional(target(), 'Target monthly revenue', 0, { min: 0 });
      return {
        monthly,
        span,
        goal,
        ...projectRevenue({ monthly, growthPct: parseNumber(growth(), 'Monthly growth', { min: -99, max: 1000 }), months: span }),
        needed: goal > 0 ? growthForTarget(monthly, goal, span) : null,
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
    const rows = [
      { label: 'Revenue this month', value: money(r.monthly), hint: 'Price times units sold.' },
      { label: `Revenue in month ${r.span}`, value: money(r.finalMonth) },
      { label: `Total over ${r.span} ${r.span === 1 ? 'month' : 'months'}`, value: money(r.total) },
    ];
    if (r.needed !== null) {
      rows.push({ label: `Growth to reach ${money(r.goal)} in month ${r.span}`, value: `${formatNumber(r.needed, 2)}% a month` });
    }
    return [{ rows, note: 'Revenue, not profit: costs, refunds and tax are not taken off. A steady rate is a simplification.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="revenue-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="revenue" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="revenue-price" label="Price per unit" value={price()} onInput={setPrice} inputMode="decimal" />
          <CalcField id="revenue-units" label="Units sold per month" value={units()} onInput={setUnits} inputMode="decimal" />
          <CalcField id="revenue-growth" label="Monthly growth (%)" value={growth()} onInput={setGrowth} inputMode="decimal" hint="Use a negative number for a decline." />
          <CalcField id="revenue-months" label="Months to project" value={months()} onInput={setMonths} inputMode="numeric" hint={`Month 1 is this month. Up to ${MAX_MONTHS}.`} />
          <CalcField
            id="revenue-target"
            label="Target monthly revenue (optional)"
            value={target()}
            onInput={setTarget}
            inputMode="decimal"
            hint="Shows the monthly growth it takes to reach it by the last month."
          />
          <CurrencySelect id="revenue-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="revenue-schedule"
            caption="Month by month"
            headers={['Month', 'Revenue', 'Running total']}
            rows={r().schedule.map((m) => [String(m.month), money(m.revenue), money(m.cumulative)])}
          />
        )}
      </Show>
      <ToolContent route="revenue-calculator" copy={copy} />
    </main>
  );
}
