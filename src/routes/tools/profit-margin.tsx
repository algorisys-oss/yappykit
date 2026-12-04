import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/profit-margin';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { priceForMargin, pricing } from '@core/finance/pricing';
import copy from '../../catalogue/profit-margin/copy';

type Mode = 'margin' | 'target';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'margin', label: 'From cost and price' },
  { value: 'target', label: 'Price for a target margin' },
];

const pct = (n: number) => `${formatNumber(n, 2)}%`;

/** Profit Margin Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('profit-margin', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('margin');
  const [cost, setCost] = createSignal('60');
  const [price, setPrice] = createSignal('100');
  const [target, setTarget] = createSignal('25');

  // Read inside CalcTool's memo, which turns a thrown parse error into the message shown.
  const result = () => {
    const c = parseNumber(cost(), 'Cost', { min: 0 });
    const p =
      mode() === 'margin'
        ? parseNumber(price(), 'Selling price', { min: 0 })
        : priceForMargin(c, parseNumber(target(), 'Target margin', { min: -1000, max: 99.99 }));
    return { price: p, ...pricing(c, p) };
  };

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const r = result();
    const markup = { label: 'Markup', value: r.markupPct === null ? 'None: a zero cost has no markup' : pct(r.markupPct), hint: 'Profit as a share of the cost.' };
    const rows =
      mode() === 'margin'
        ? [
            { label: 'Margin', value: pct(r.marginPct), hint: 'Profit as a share of the price.' },
            { label: 'Profit per sale', value: money(r.profit) },
            markup,
          ]
        : [
            { label: 'Price to charge', value: money(r.price), hint: `At this price, ${pct(r.marginPct)} of every sale is profit.` },
            { label: 'Profit per sale', value: money(r.profit) },
            markup,
          ];
    return [{ rows, note: r.profit < 0 ? 'The price is below the cost, so each sale loses money.' : 'Gross margin: before overheads, tax and fees.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="profit-margin" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="margin" compute={compute}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="margin-cost" label="Cost" value={cost()} onInput={setCost} inputMode="decimal" hint="What one item costs you to buy or make." />
          <Show
            when={mode() === 'margin'}
            fallback={
              <CalcField id="margin-target" label="Target margin (%)" value={target()} onInput={setTarget} inputMode="decimal" hint="The share of the price you want to keep as profit." />
            }
          >
            <CalcField id="margin-price" label="Selling price" value={price()} onInput={setPrice} inputMode="decimal" />
          </Show>
          <CurrencySelect id="margin-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="profit-margin" copy={copy} />
    </main>
  );
}
