import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/discount-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { applyDiscounts, originalPrice } from '@core/finance/discount';
import copy from '../../catalogue/discount-calculator/copy';

type Mode = 'after' | 'before';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'after', label: 'Price after discount' },
  { value: 'before', label: 'Price before discount' },
];

const RATE = { min: 0, max: 100 };
const pct = (x: number) => `${formatNumber(x, 2)}%`;

/** Discount Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('discount-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('after');
  const [price, setPrice] = createSignal('100');
  const [first, setFirst] = createSignal('20');
  const [second, setSecond] = createSignal('');
  const [third, setThird] = createSignal('');
  const [sale, setSale] = createSignal('60');
  const [rate, setRate] = createSignal('25');
  const money = (x: number) => formatMoney(x, currency());

  // Blank extra discounts are skipped, so one field serves a single discount and a stack alike.
  const stacked = createMemo(() => {
    if (mode() !== 'after') return null;
    try {
      const list = [parseNumber(first(), 'Discount', RATE)];
      if (second().trim()) list.push(parseNumber(second(), 'Second discount', RATE));
      if (third().trim()) list.push(parseNumber(third(), 'Third discount', RATE));
      return applyDiscounts(parseNumber(price(), 'Price', { min: 0 }), list);
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] {
    if (mode() === 'before') {
      const s = parseNumber(sale(), 'Sale price', { min: 0 });
      const p = parseNumber(rate(), 'Discount', RATE);
      const o = originalPrice(s, p);
      return [{ rows: [
        { label: 'Price before the discount', value: money(o), hint: `${pct(p)} off ${money(o)} is ${money(s)}.` },
        { label: 'Amount saved', value: money(o - s) },
      ] }];
    }
    const r = stacked();
    if (r instanceof Error) throw r;
    if (!r) return [];
    const rows = [
      { label: 'Price to pay', value: money(r.final) },
      { label: 'You save', value: money(r.saved), hint: `${pct(r.effectivePct)} off in total.` },
    ];
    if (r.steps.length > 1) {
      const added = r.steps.reduce((a, s) => a + s.pct, 0);
      rows.push({ label: 'Total discount', value: pct(r.effectivePct), hint: `Not ${pct(added)}: each discount comes off the price already reduced by the one before.` });
    }
    return [{ rows }];
  }

  const steps = () => {
    const r = stacked();
    return r && !(r instanceof Error) && r.steps.length > 1 ? r.steps : null;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="discount" compute={compute}>
        <CalcModes label="What do you know?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Show
            when={mode() === 'after'}
            fallback={
              <>
                <CalcField id="discount-sale" label="Sale price" value={sale()} onInput={setSale} inputMode="decimal" />
                <CalcField id="discount-rate" label="Discount (%)" value={rate()} onInput={setRate} inputMode="decimal" />
              </>
            }
          >
            <CalcField id="discount-price" label="Price" value={price()} onInput={setPrice} inputMode="decimal" hint="The price before any discount." />
            <CalcField id="discount-first" label="Discount (%)" value={first()} onInput={setFirst} inputMode="decimal" />
            <CalcField id="discount-second" label="Second discount (%), optional" value={second()} onInput={setSecond} inputMode="decimal" hint="For an extra % off the sale price." />
            <CalcField id="discount-third" label="Third discount (%), optional" value={third()} onInput={setThird} inputMode="decimal" />
          </Show>
          <CurrencySelect id="discount-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={steps()}>
        {(s) => (
          <CalcTable
            id="discount-steps"
            caption="One discount at a time"
            headers={['Discount', 'Taken off', 'Price after']}
            rows={s().map((x) => [pct(x.pct), money(x.off), money(x.after)])}
          />
        )}
      </Show>
      <ToolContent route="discount-calculator" copy={copy} />
    </main>
  );
}
