import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/mortgage-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { mortgage } from '@core/finance/mortgage';
import type { LoanMonth } from '@core/finance/loan';
import copy from '../../catalogue/mortgage-calculator/copy';

const DOWN_UNITS = [
  { value: 'pct', label: 'Percent of price' },
  { value: 'amount', label: 'Amount' },
] as const;

/** Mortgage Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('mortgage-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [price, setPrice] = createSignal('400,000');
  const [down, setDown] = createSignal('20');
  const [downUnit, setDownUnit] = createSignal<'pct' | 'amount'>('pct');
  const [years, setYears] = createSignal('30');
  const [rate, setRate] = createSignal('6.5');
  const [tax, setTax] = createSignal('');
  const [insurance, setInsurance] = createSignal('');

  const result = createMemo(() => {
    try {
      const pct = downUnit() === 'pct';
      return mortgage({
        price: parseNumber(price(), 'Home price', { min: 1 }),
        down: parseNumber(down(), 'Down payment', pct ? { min: 0, max: 100 } : { min: 0 }),
        downIsPct: pct,
        years: parseNumber(years(), 'Term (years)', { min: 1, max: 50, integer: true }),
        ratePct: parseNumber(rate(), 'Yearly interest rate', { min: 0, max: 100 }),
        taxYearly: parseOptional(tax(), 'Property tax per year', 0, { min: 0 }),
        insuranceYearly: parseOptional(insurance(), 'Home insurance per year', 0, { min: 0 }),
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
    const monthly: CalcRow[] = [{ label: 'Loan payment', value: money(r.payment), hint: 'Principal and interest.' }];
    if (r.monthlyTax > 0) monthly.push({ label: 'Property tax', value: money(r.monthlyTax), hint: 'A twelfth of the yearly bill.' });
    if (r.monthlyInsurance > 0) monthly.push({ label: 'Home insurance', value: money(r.monthlyInsurance), hint: 'A twelfth of the yearly premium.' });
    if (r.monthlyTax + r.monthlyInsurance > 0) monthly.push({ label: 'Total each month', value: money(r.monthlyTotal) });
    return [
      { title: 'Each month', rows: monthly },
      {
        title: 'Over the loan',
        rows: [
          { label: 'Loan amount', value: money(r.loan) },
          {
            label: 'Down payment',
            value: money(r.downAmount),
            hint: `${formatNumber(r.downPct, 1)}% of the price.${r.downPct < 20 ? ' Under 20%, many lenders add mortgage insurance (PMI), not included here.' : ''}`,
          },
          { label: 'Total interest', value: money(r.totalInterest) },
          { label: 'Total of loan payments', value: money(r.totalPaid) },
        ],
        note: 'Fixed rate, before fees, PMI and closing costs. An illustration, not financial advice.',
      },
    ];
  }

  function yearRows(schedule: LoanMonth[]): string[][] {
    const rows: string[][] = [];
    for (let i = 0; i < schedule.length; i += 12) {
      const year = schedule.slice(i, i + 12);
      const sum = (k: 'principal' | 'interest') => year.reduce((s, m) => s + m[k], 0);
      rows.push([String(i / 12 + 1), money(sum('principal')), money(sum('interest')), money(year[year.length - 1]!.balance)]);
    }
    return rows;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="mortgage-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="mortgage" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="mortgage-price" label="Home price" value={price()} onInput={setPrice} inputMode="decimal" />
          <CalcField id="mortgage-rate" label="Yearly interest rate (%)" value={rate()} onInput={setRate} inputMode="decimal" />
          <CalcField id="mortgage-down" label="Down payment" value={down()} onInput={setDown} inputMode="decimal" />
          <CalcSelect id="mortgage-down-unit" label="Down payment as" value={downUnit()} onChange={setDownUnit} options={DOWN_UNITS} />
          <CalcField id="mortgage-years" label="Term (years)" value={years()} onInput={setYears} inputMode="numeric" />
          <CurrencySelect id="mortgage-currency" value={currency()} onChange={setCurrency} />
          <CalcField
            id="mortgage-tax"
            label="Property tax per year (optional)"
            value={tax()}
            onInput={setTax}
            inputMode="decimal"
            placeholder="0"
          />
          <CalcField
            id="mortgage-insurance"
            label="Home insurance per year (optional)"
            value={insurance()}
            onInput={setInsurance}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="mortgage-schedule"
            caption="Year by year"
            headers={['Year', 'Principal', 'Interest', 'Balance']}
            rows={yearRows(r().schedule)}
          />
        )}
      </Show>
      <ToolContent route="mortgage-calculator" copy={copy} />
    </main>
  );
}
