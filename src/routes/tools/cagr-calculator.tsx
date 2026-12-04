import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/cagr-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { cagr, growAt } from '@core/finance/cagr';
import copy from '../../catalogue/cagr-calculator/copy';

const pct = (n: number) => `${formatNumber(n, 2)}%`;

/** CAGR Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cagr-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [start, setStart] = createSignal('10,000');
  const [end, setEnd] = createSignal('20,000');
  const [years, setYears] = createSignal('5');

  const result = createMemo(() => {
    try {
      const s = parseNumber(start(), 'Starting value', { min: 0 });
      const e = parseNumber(end(), 'Ending value', { min: 0 });
      const y = parseNumber(years(), 'Years', { min: 1 / 12, max: 200 });
      return { start: s, end: e, years: y, rate: cagr(s, e, y) };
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
    const total = (r.end / r.start - 1) * 100;
    return [
      {
        rows: [
          { label: 'CAGR', value: pct(r.rate), hint: 'The one steady yearly rate that turns the start value into the end value.' },
          { label: 'Total growth', value: pct(total), hint: `${formatNumber(r.end / r.start, 2)} times the starting value.` },
          {
            label: 'Simple yearly average',
            value: pct(total / r.years),
            hint: 'Total growth divided by years. It leaves out compounding, so it overstates a gain.',
          },
        ],
        note: 'CAGR smooths the path: the real value may have risen and fallen on the way.',
      },
    ];
  }

  // Whole years only; a fractional term still ends on the ending value.
  const path = (r: NonNullable<ReturnType<typeof ok>>) => {
    const rows: string[][] = [];
    for (let y = 1; y < r.years && y <= 200; y++) rows.push([String(y), money(growAt(r.start, r.rate, y))]);
    rows.push([formatNumber(r.years, 2), money(r.end)]);
    return rows;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cagr-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="cagr" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="cagr-start" label="Starting value" value={start()} onInput={setStart} inputMode="decimal" />
          <CalcField id="cagr-end" label="Ending value" value={end()} onInput={setEnd} inputMode="decimal" />
          <CalcField id="cagr-years" label="Years" value={years()} onInput={setYears} inputMode="decimal" hint="18 months is 1.5." />
          <CurrencySelect id="cagr-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => <CalcTable id="cagr-path" caption="The steady path at this rate" headers={['Year', 'Value']} rows={path(r())} />}
      </Show>
      <ToolContent route="cagr-calculator" copy={copy} />
    </main>
  );
}
