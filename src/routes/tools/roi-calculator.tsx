import { createMemo, createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/roi-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { roi } from '@core/finance/roi';
import copy from '../../catalogue/roi-calculator/copy';

/** ROI Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('roi-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [invested, setInvested] = createSignal('10,000');
  const [returned, setReturned] = createSignal('15,000');
  const [years, setYears] = createSignal('4');

  const result = createMemo(() => {
    try {
      const held = parseOptional(years(), 'Years held', 0, { min: 0, max: 200 });
      const r = roi({
        invested: parseNumber(invested(), 'Amount invested', { min: 0 }),
        returned: parseNumber(returned(), 'Final value', { min: 0 }),
        ...(held > 0 ? { years: held } : {}),
      });
      return { ...r, held };
    } catch (err) {
      return err as Error;
    }
  });

  const money = (n: number) => formatMoney(n, currency());
  const pct = (n: number) => `${formatNumber(n, 2)}%`;

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const rows: CalcRow[] = [
      { label: r.gain < 0 ? 'Loss' : 'Gain', value: money(r.gain) },
      { label: 'Return on investment', value: pct(r.roiPct) },
    ];
    if (r.annualPct !== null) {
      rows.push({
        label: 'Annualized return',
        value: pct(r.annualPct),
        hint: `The steady yearly rate, compounded, that turns one value into the other. Dividing ${pct(r.roiPct)} by ${formatNumber(r.held, 2)} years gives ${pct(r.roiPct / r.held)}, which leaves out compounding.`,
      });
    }
    return [{ rows, note: 'Before tax, fees and inflation. An illustration, not financial advice.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="roi-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="roi" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="roi-invested" label="Amount invested" value={invested()} onInput={setInvested} inputMode="decimal" />
          <CalcField
            id="roi-returned"
            label="Final value"
            value={returned()}
            onInput={setReturned}
            inputMode="decimal"
            hint="What it is worth now, or everything it paid back."
          />
          <CalcField
            id="roi-years"
            label="Years held (optional)"
            value={years()}
            onInput={setYears}
            inputMode="decimal"
            placeholder="0"
            hint="Fill this in for the yearly rate. 18 months is 1.5."
          />
          <CurrencySelect id="roi-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="roi-calculator" copy={copy} />
    </main>
  );
}
