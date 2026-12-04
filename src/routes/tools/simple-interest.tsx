import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/simple-interest';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { solveSimpleInterest, type SimpleUnknown } from '@core/finance/simple-interest';
import copy from '../../catalogue/simple-interest/copy';

const UNKNOWNS = [
  { value: 'interest', label: 'Interest' },
  { value: 'principal', label: 'Principal' },
  { value: 'rate', label: 'Rate' },
  { value: 'years', label: 'Time' },
] as const;

const UNITS = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
] as const;

/** Simple Interest Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('simple-interest', copy);
  const [currency, setCurrency] = useCurrency();
  const [unknown, setUnknown] = createSignal<SimpleUnknown>('interest');
  const [principal, setPrincipal] = createSignal('5,000');
  const [rate, setRate] = createSignal('4');
  const [time, setTime] = createSignal('3');
  const [unit, setUnit] = createSignal<'years' | 'months'>('years');
  const [interest, setInterest] = createSignal('600');

  const perYear = () => (unit() === 'years' ? 1 : 12);
  const result = createMemo(() => {
    try {
      const u = unknown();
      return solveSimpleInterest(u, {
        principal: u === 'principal' ? undefined : parseNumber(principal(), 'Principal', { min: 0 }),
        ratePct: u === 'rate' ? undefined : parseNumber(rate(), 'Yearly interest rate', { min: 0, max: 1000 }),
        years: u === 'years' ? undefined : parseNumber(time(), 'Time', { min: 0, max: 1200 }) / perYear(),
        interest: u === 'interest' ? undefined : parseNumber(interest(), 'Interest earned', { min: 0 }),
      });
    } catch (err) {
      return err as Error;
    }
  });

  const money = (n: number) => formatMoney(n, currency());
  const span = (years: number) =>
    years < 1 ? `${formatNumber(years * 12, 2)} months` : `${formatNumber(years, 3)} years (${formatNumber(years * 12, 1)} months)`;

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const answer = {
      interest: { label: 'Interest earned', value: money(r.interest) },
      principal: { label: 'Principal', value: money(r.principal) },
      rate: { label: 'Yearly interest rate', value: `${formatNumber(r.ratePct, 3)}%` },
      years: { label: 'Time', value: span(r.years) },
    }[unknown()];
    return [
      {
        rows: [
          answer,
          { label: 'Principal plus interest', value: money(r.total) },
          { label: 'Interest per year', value: money((r.principal * r.ratePct) / 100) },
        ],
        note: 'Interest on the principal only, never on earlier interest. An illustration, not financial advice.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="simple-interest" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="simple" compute={compute}>
        <CalcModes label="Work out" value={unknown()} onChange={setUnknown} options={UNKNOWNS} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Show when={unknown() !== 'principal'}>
            <CalcField id="simple-principal" label="Principal" value={principal()} onInput={setPrincipal} inputMode="decimal" />
          </Show>
          <Show when={unknown() !== 'rate'}>
            <CalcField id="simple-rate" label="Yearly interest rate (%)" value={rate()} onInput={setRate} inputMode="decimal" />
          </Show>
          <Show when={unknown() !== 'years'}>
            <CalcField id="simple-time" label="Time" value={time()} onInput={setTime} inputMode="decimal" />
            <CalcSelect id="simple-unit" label="Time in" value={unit()} onChange={setUnit} options={UNITS} />
          </Show>
          <Show when={unknown() !== 'interest'}>
            <CalcField id="simple-earned" label="Interest earned" value={interest()} onInput={setInterest} inputMode="decimal" />
          </Show>
          <CurrencySelect id="simple-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="simple-interest" copy={copy} />
    </main>
  );
}
