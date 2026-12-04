import { createMemo, createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/salary-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { convertPay, type PayPeriod } from '@core/finance/salary';
import copy from '../../catalogue/salary-calculator/copy';

const PERIODS = [
  { value: 'hourly', label: 'Hour' },
  { value: 'daily', label: 'Day' },
  { value: 'weekly', label: 'Week' },
  { value: 'monthly', label: 'Month' },
  { value: 'yearly', label: 'Year' },
] as const;

/** Salary Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('salary-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [amount, setAmount] = createSignal('25');
  const [period, setPeriod] = createSignal<PayPeriod>('hourly');
  const [hours, setHours] = createSignal('40');
  const [days, setDays] = createSignal('5');
  const [weeks, setWeeks] = createSignal('52');

  const result = createMemo(() => {
    try {
      return convertPay(parseNumber(amount(), 'Pay', { min: 0 }), period(), {
        hoursPerWeek: parseNumber(hours(), 'Hours per week', { min: 0.5, max: 168 }),
        daysPerWeek: parseNumber(days(), 'Days per week', { min: 0.5, max: 7 }),
        weeksPerYear: parseNumber(weeks(), 'Paid weeks per year', { min: 1, max: 52.18 }),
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
        rows: [
          { label: 'Per hour', value: money(r.hourly) },
          { label: 'Per day', value: money(r.daily) },
          { label: 'Per week', value: money(r.weekly) },
          { label: 'Every two weeks', value: money(r.weekly * 2) },
          { label: 'Per month', value: money(r.monthly), hint: 'A twelfth of the year, so months are equal.' },
          { label: 'Per year', value: money(r.yearly) },
        ],
        note: 'Gross pay, before tax and deductions. Overtime and bonuses are not included.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="salary-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="salary" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="salary-amount" label="Pay" value={amount()} onInput={setAmount} inputMode="decimal" />
          <CalcSelect id="salary-period" label="Paid per" value={period()} onChange={setPeriod} options={PERIODS} />
          <CalcField id="salary-hours" label="Hours per week" value={hours()} onInput={setHours} inputMode="decimal" />
          <CalcField id="salary-days" label="Days per week" value={days()} onInput={setDays} inputMode="decimal" />
          <CalcField
            id="salary-weeks"
            label="Paid weeks per year"
            value={weeks()}
            onInput={setWeeks}
            inputMode="decimal"
            hint="52 with paid holidays. Fewer if time off is unpaid."
          />
          <CurrencySelect id="salary-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="salary-calculator" copy={copy} />
    </main>
  );
}
