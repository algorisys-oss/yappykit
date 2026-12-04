import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/savings-goal';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { depositForGoal, monthsToGoal } from '@core/finance/savings-goal';
import { formatMonths, wholeMonthsBetween } from '@core/finance/months-between';
import copy from '../../catalogue/savings-goal/copy';

type Mode = 'date' | 'monthly';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'date', label: 'By a date' },
  { value: 'monthly', label: 'At a monthly amount' },
];

/** A local calendar date as YYYY-MM-DD, the value a date input reads and writes. */
function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Savings Goal Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('savings-goal', copy);
  const [currency, setCurrency] = useCurrency();
  const now = new Date();
  const today = isoDate(now);
  const [mode, setMode] = createSignal<Mode>('date');
  const [target, setTarget] = createSignal('10,000');
  const [current, setCurrent] = createSignal('');
  const [rate, setRate] = createSignal('4');
  const [date, setDate] = createSignal(isoDate(new Date(now.getFullYear() + 3, now.getMonth(), now.getDate())));
  const [monthly, setMonthly] = createSignal('200');

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const goal = parseNumber(target(), 'Savings goal', { min: 0 });
    const saved = parseOptional(current(), 'Saved so far', 0, { min: 0 });
    const ratePct = parseOptional(rate(), 'Yearly interest rate', 0, { min: 0, max: 100 });
    const note = 'Interest is added monthly at the yearly rate / 12, before tax. An illustration, not financial advice.';

    if (mode() === 'monthly') {
      const deposit = parseNumber(monthly(), 'Monthly saving', { min: 0 });
      const r = monthsToGoal({ target: goal, current: saved, monthly: deposit, ratePct });
      const paidIn = saved + deposit * r.months;
      return [
        {
          rows: [
            { label: 'Time to reach the goal', value: r.months === 0 ? 'Already there' : formatMonths(r.months), hint: `${r.months} monthly deposits.` },
            { label: 'Balance by then', value: money(r.balance) },
            { label: 'Total you pay in', value: money(paidIn) },
            { label: 'Interest earned', value: money(r.balance - paidIn) },
          ],
          note,
        },
      ];
    }

    const months = wholeMonthsBetween(today, date());
    if (months < 1) throw new Error('Pick a goal date at least one month from today.');
    const deposit = depositForGoal({ target: goal, current: saved, months, ratePct });
    const growth = (1 + ratePct / 1200) ** months;
    // With no deposit needed, the savings already on hand overshoot the goal on their own.
    const balance = deposit > 0 ? goal : saved * growth;
    const paidIn = saved + deposit * months;
    return [
      {
        rows: [
          {
            label: 'Save each month',
            value: money(deposit),
            hint: deposit > 0 ? `${months} monthly deposits, the first one month from today.` : 'What you have saved already reaches the goal with interest.',
          },
          { label: 'Time to the goal date', value: formatMonths(months) },
          { label: 'Total you pay in', value: money(paidIn) },
          { label: 'Interest earned', value: money(balance - paidIn), hint: paidIn > 0 ? `${formatNumber(((balance - paidIn) / paidIn) * 100, 1)}% on top of what you pay in.` : undefined },
        ],
        note,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="savings-goal" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="goal" compute={compute}>
        <CalcModes label="How do you want to plan it?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="goal-target" label="Savings goal" value={target()} onInput={setTarget} inputMode="decimal" />
          <CalcField id="goal-current" label="Saved so far (optional)" value={current()} onInput={setCurrent} inputMode="decimal" placeholder="0" />
          <Show
            when={mode() === 'date'}
            fallback={<CalcField id="goal-monthly" label="Monthly saving" value={monthly()} onInput={setMonthly} inputMode="decimal" hint="Paid in at the end of each month." />}
          >
            <div>
              <label class="mb-1 block text-sm font-medium" for="goal-date">
                Goal date
              </label>
              <input
                id="goal-date"
                type="date"
                value={date()}
                min={today}
                onInput={(e) => setDate(e.currentTarget.value)}
                class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </div>
          </Show>
          <CalcField
            id="goal-rate"
            label="Yearly interest rate (%)"
            value={rate()}
            onInput={setRate}
            inputMode="decimal"
            placeholder="0"
            hint="What your savings account pays. Blank means none."
          />
          <CurrencySelect id="goal-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="savings-goal" copy={copy} />
    </main>
  );
}
