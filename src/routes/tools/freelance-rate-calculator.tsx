import { createMemo, createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/freelance-rate-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { freelanceRate } from '@core/finance/freelance-rate';
import copy from '../../catalogue/freelance-rate-calculator/copy';

/** Freelance Rate Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('freelance-rate-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [goal, setGoal] = createSignal('60,000');
  const [costs, setCosts] = createSignal('6,000');
  const [tax, setTax] = createSignal('25');
  const [hours, setHours] = createSignal('25');
  const [weeksOff, setWeeksOff] = createSignal('6');
  const [dayHours, setDayHours] = createSignal('8');

  const result = createMemo(() => {
    try {
      return freelanceRate({
        takeHome: parseNumber(goal(), 'Take-home pay per year', { min: 0 }),
        costs: parseOptional(costs(), 'Business costs per year', 0, { min: 0 }),
        taxPct: parseOptional(tax(), 'Tax share', 0, { min: 0, max: 99 }),
        billableHoursPerWeek: parseNumber(hours(), 'Billable hours per week', { min: 0.5, max: 168 }),
        weeksOff: parseOptional(weeksOff(), 'Weeks off per year', 0, { min: 0, max: 51 }),
        dayHours: parseNumber(dayHours(), 'Hours in a billed day', { min: 0.5, max: 24 }),
      });
    } catch (err) {
      return err as Error;
    }
  });

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    return [
      {
        title: 'Charge at least',
        rows: [
          { label: 'Hourly rate', value: money(r.hourly) },
          { label: 'Day rate', value: money(r.daily) },
        ],
      },
      {
        title: 'Where it goes in a year',
        rows: [
          { label: 'Invoiced', value: money(r.revenue), hint: `About ${money(r.revenue / 12)} a month on average.` },
          { label: 'Business costs', value: money(r.revenue - r.profit) },
          { label: 'Tax', value: money(r.tax) },
          { label: 'Take-home', value: money(r.profit - r.tax) },
          { label: 'Billable hours', value: formatNumber(r.billableHours, 1) },
        ],
        note: 'Assumes every billable hour is paid and tax is a flat share of profit. An illustration, not financial or tax advice.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="freelance-rate-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="freelance" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField
            id="freelance-goal"
            label="Take-home pay per year"
            value={goal()}
            onInput={setGoal}
            inputMode="decimal"
            hint="What you want to keep after tax and costs."
          />
          <CalcField
            id="freelance-costs"
            label="Business costs per year"
            value={costs()}
            onInput={setCosts}
            inputMode="decimal"
            hint="Software, equipment, insurance, accountant, pension."
          />
          <CalcField
            id="freelance-tax"
            label="Tax share of profit (%)"
            value={tax()}
            onInput={setTax}
            inputMode="decimal"
            hint="Income tax and social charges together, as a rough share."
          />
          <CalcField
            id="freelance-hours"
            label="Billable hours per week"
            value={hours()}
            onInput={setHours}
            inputMode="decimal"
            hint="Hours a client pays for, not hours at the desk."
          />
          <CalcField
            id="freelance-weeks-off"
            label="Weeks off per year"
            value={weeksOff()}
            onInput={setWeeksOff}
            inputMode="decimal"
            hint="Holidays, public holidays, sick days and gaps between clients."
          />
          <CalcField id="freelance-day-hours" label="Hours in a billed day" value={dayHours()} onInput={setDayHours} inputMode="decimal" />
          <CurrencySelect id="freelance-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="freelance-rate-calculator" copy={copy} />
    </main>
  );
}
