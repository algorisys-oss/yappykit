import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/markup-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { priceForMarkup, pricing } from '@core/finance/pricing';
import copy from '../../catalogue/markup-calculator/copy';

type Mode = 'price' | 'markup';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'price', label: 'Find the price' },
  { value: 'markup', label: 'Find the markup' },
];

const pct = (n: number) => `${formatNumber(n, 2)}%`;

/** Markup Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markup-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('price');
  const [cost, setCost] = createSignal('40');
  const [markup, setMarkup] = createSignal('50');
  const [price, setPrice] = createSignal('60');

  // Read inside CalcTool's memo, which turns a thrown parse error into the message shown.
  const result = () => {
    const c = parseNumber(cost(), 'Cost', { min: 0 });
    const p = mode() === 'price' ? priceForMarkup(c, parseNumber(markup(), 'Markup', { min: -100, max: 100000 })) : parseNumber(price(), 'Selling price', { min: 0 });
    return { price: p, ...pricing(c, p) };
  };

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const r = result();
    const rows =
      mode() === 'price'
        ? [
            { label: 'Selling price', value: money(r.price) },
            { label: 'Profit per sale', value: money(r.profit) },
            { label: 'Margin', value: pct(r.marginPct), hint: 'Profit as a share of the price. Always smaller than the markup.' },
          ]
        : [
            {
              label: 'Markup',
              value: r.markupPct === null ? 'None: a zero cost has no markup' : pct(r.markupPct),
              hint: 'Profit as a share of the cost.',
            },
            { label: 'Margin', value: pct(r.marginPct), hint: 'Profit as a share of the price.' },
            { label: 'Profit per sale', value: money(r.profit) },
          ];
    return [{ rows, note: r.profit < 0 ? 'The price is below the cost, so each sale loses money.' : 'Before tax, shipping and fees.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markup-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="markup" compute={compute}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="markup-cost" label="Cost" value={cost()} onInput={setCost} inputMode="decimal" hint="What one item costs you to buy or make." />
          <Show
            when={mode() === 'price'}
            fallback={<CalcField id="markup-price" label="Selling price" value={price()} onInput={setPrice} inputMode="decimal" />}
          >
            <CalcField id="markup-pct" label="Markup (%)" value={markup()} onInput={setMarkup} inputMode="decimal" hint="50 means the price is the cost plus half again." />
          </Show>
          <CurrencySelect id="markup-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="markup-calculator" copy={copy} />
    </main>
  );
}
