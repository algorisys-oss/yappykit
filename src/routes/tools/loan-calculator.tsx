import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { LoanCalculatorPreview } from '../calc-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { amortize, type LoanMonth } from '@core/finance/loan';
import copy from '../../catalogue/loan-calculator/copy';

const UNITS = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
] as const;

/** Up to this many months the table lists every month; longer loans are summed by year. */
const MONTHLY_ROWS = 36;

const span = (months: number) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, one: string) => (n === 1 ? `1 ${one}` : `${n} ${one}s`);
  return [y ? part(y, 'year') : '', m ? part(m, 'month') : ''].filter(Boolean).join(' ');
};

/** Loan and EMI Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('loan-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [principal, setPrincipal] = createSignal('100,000');
  const [rate, setRate] = createSignal('9');
  const [term, setTerm] = createSignal('20');
  const [unit, setUnit] = createSignal<'years' | 'months'>('years');
  const [extra, setExtra] = createSignal('');

  const result = createMemo(() => {
    try {
      const t = parseNumber(term(), 'Term', { min: unit() === 'years' ? 1 / 12 : 1, max: unit() === 'years' ? 50 : 600 });
      const months = Math.round(unit() === 'years' ? t * 12 : t);
      const loan = amortize({
        principal: parseNumber(principal(), 'Loan amount', { min: 1 }),
        ratePct: parseNumber(rate(), 'Yearly interest rate', { min: 0, max: 100 }),
        months,
        extra: parseOptional(extra(), 'Extra monthly payment', 0, { min: 0 }),
      });
      return { ...loan, term: months };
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
    const share = r.totalPaid > 0 ? (r.totalInterest / r.totalPaid) * 100 : 0;
    const rows = [
      { label: 'Monthly payment (EMI)', value: money(r.payment) },
      { label: 'Total interest', value: money(r.totalInterest), hint: `${formatNumber(share, 1)}% of everything you pay.` },
      { label: 'Total paid', value: money(r.totalPaid) },
    ];
    const early = r.term - r.months;
    rows.push({
      label: 'Paid off in',
      value: span(r.months),
      ...(early > 0 ? { hint: `${r.months} payments: ${span(early)} early, thanks to the extra payment.` } : {}),
    });
    return [{ rows, note: 'Fixed rate, before fees, insurance and taxes. An illustration, not financial advice.' }];
  }

  /** Each month for a short loan; a row per year for a long one. */
  function tableRows(schedule: LoanMonth[]): string[][] {
    if (schedule.length <= MONTHLY_ROWS) {
      return schedule.map((m) => [String(m.month), money(m.payment), money(m.principal), money(m.interest), money(m.balance)]);
    }
    const years: string[][] = [];
    for (let i = 0; i < schedule.length; i += 12) {
      const year = schedule.slice(i, i + 12);
      const sum = (k: 'payment' | 'principal' | 'interest') => year.reduce((s, m) => s + m[k], 0);
      years.push([String(i / 12 + 1), money(sum('payment')), money(sum('principal')), money(sum('interest')), money(year[year.length - 1]!.balance)]);
    }
    return years;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="loan-calculator" preview={LoanCalculatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="loan" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="loan-principal" label="Loan amount" value={principal()} onInput={setPrincipal} inputMode="decimal" />
          <CalcField id="loan-rate" label="Yearly interest rate (%)" value={rate()} onInput={setRate} inputMode="decimal" />
          <CalcField id="loan-term" label="Term" value={term()} onInput={setTerm} inputMode="decimal" />
          <CalcSelect id="loan-unit" label="Term in" value={unit()} onChange={setUnit} options={UNITS} />
          <CalcField
            id="loan-extra"
            label="Extra monthly payment (optional)"
            value={extra()}
            onInput={setExtra}
            inputMode="decimal"
            placeholder="0"
            hint="Paid on top of the EMI, straight off the balance."
          />
          <CurrencySelect id="loan-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="loan-schedule"
            caption={r().schedule.length <= MONTHLY_ROWS ? 'Month by month' : 'Year by year'}
            headers={[r().schedule.length <= MONTHLY_ROWS ? 'Month' : 'Year', 'Paid', 'Principal', 'Interest', 'Balance']}
            rows={tableRows(r().schedule)}
          />
        )}
      </Show>
      <ToolContent route="loan-calculator" copy={copy} />
    </main>
  );
}
