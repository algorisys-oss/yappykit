import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/tip-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { splitBill } from '@core/finance/tip';
import copy from '../../catalogue/tip-calculator/copy';

/** The rates people usually choose between; any rate can be typed above. */
const COMMON = [10, 15, 18, 20, 25];

/** Tip Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('tip-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [bill, setBill] = createSignal('84');
  const [tip, setTip] = createSignal('15');
  const [people, setPeople] = createSignal('1');
  const [roundUp, setRoundUp] = createSignal(false);
  const money = (x: number) => formatMoney(x, currency());

  const inputs = () => ({
    bill: parseNumber(bill(), 'Bill', { min: 0 }),
    tipPct: parseNumber(tip(), 'Tip', { min: 0, max: 100 }),
    people: parseNumber(people(), 'People', { min: 1, max: 1000, integer: true }),
    roundUp: roundUp(),
  });

  function compute(): CalcSection[] {
    const r = splitBill(inputs());
    const rows = [
      { label: 'Tip', value: money(r.tip), ...(roundUp() ? { hint: `${formatNumber(r.effectiveTipPct, 2)}% of the bill after rounding.` } : {}) },
      { label: 'Total with tip', value: money(r.total) },
    ];
    if (r.perPerson !== r.total) {
      rows.push({ label: 'Each person pays', value: money(r.perPerson), hint: `${money(r.tipPerPerson)} of it is tip.` });
    }
    return [{ rows }];
  }

  const table = () => {
    try {
      const i = inputs();
      return COMMON.map((pct) => {
        const r = splitBill({ ...i, tipPct: pct });
        return [`${pct}%`, money(r.tip), money(r.total), money(r.perPerson)];
      });
    } catch {
      return [];
    }
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="tip" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="tip-bill" label="Bill" value={bill()} onInput={setBill} inputMode="decimal" hint="The amount on the bill, tax included or not, as you choose to tip on it." />
          <CalcField id="tip-pct" label="Tip (%)" value={tip()} onInput={setTip} inputMode="decimal" />
          <CalcField id="tip-people" label="People" value={people()} onInput={setPeople} inputMode="numeric" />
          <CurrencySelect id="tip-currency" value={currency()} onChange={setCurrency} />
        </div>
        <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={roundUp()} onChange={(e) => setRoundUp(e.currentTarget.checked)} />
          Round each share up to a whole amount
        </label>
      </CalcTool>
      <CalcTable id="tip-common" caption="At the usual rates" headers={['Tip', 'Tip amount', 'Total', 'Each person']} rows={table()} />
      <ToolContent route="tip-calculator" copy={copy} />
    </main>
  );
}
