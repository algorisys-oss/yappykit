import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/break-even-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { breakEven } from '@core/finance/pricing';
import copy from '../../catalogue/break-even-calculator/copy';

/** Sales levels around break-even for the table, as shares of the break-even units. */
const LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const units = (n: number) => `${formatNumber(n, 0)} ${n === 1 ? 'unit' : 'units'}`;

/** Break-even Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('break-even-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [fixed, setFixed] = createSignal('10,000');
  const [price, setPrice] = createSignal('50');
  const [variable, setVariable] = createSignal('30');
  const [target, setTarget] = createSignal('');

  const result = createMemo(() => {
    try {
      const input = {
        fixedCosts: parseNumber(fixed(), 'Fixed costs', { min: 0 }),
        price: parseNumber(price(), 'Price per unit', { min: 0 }),
        variableCost: parseNumber(variable(), 'Variable cost per unit', { min: 0 }),
      };
      const profit = parseOptional(target(), 'Profit target', 0, { min: 0 });
      return { input, even: breakEven(input), goal: profit > 0 ? { profit, ...breakEven({ ...input, targetProfit: profit }) } : null };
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
    const { even, goal } = r;
    const rows = [
      {
        label: 'Break-even units',
        value: units(even.units),
        ...(even.units !== even.exactUnits ? { hint: `${formatNumber(even.exactUnits, 2)} exactly, rounded up to a whole sale.` } : {}),
      },
      { label: 'Break-even revenue', value: money(even.revenue) },
      { label: 'Contribution per unit', value: money(even.contribution), hint: `${formatNumber(even.contributionPct, 2)}% of each sale goes to fixed costs, then profit.` },
    ];
    if (goal) {
      rows.push({ label: `Units for ${money(goal.profit)} profit`, value: units(goal.units) }, { label: 'Revenue for that profit', value: money(goal.revenue) });
    }
    return [{ rows, note: 'Assumes one price and one variable cost per unit at every volume.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="break-even-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="breakeven" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="breakeven-fixed" label="Fixed costs" value={fixed()} onInput={setFixed} inputMode="decimal" hint="Rent, salaries, software: costs that stay the same however much you sell." />
          <CalcField id="breakeven-price" label="Price per unit" value={price()} onInput={setPrice} inputMode="decimal" />
          <CalcField id="breakeven-variable" label="Variable cost per unit" value={variable()} onInput={setVariable} inputMode="decimal" hint="Materials, packaging, payment fees: what each extra sale costs." />
          <CalcField id="breakeven-target" label="Profit target (optional)" value={target()} onInput={setTarget} inputMode="decimal" placeholder="0" />
          <CurrencySelect id="breakeven-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={ok()}>
        {(r) => (
          <CalcTable
            id="breakeven-levels"
            caption="Profit at different sales"
            headers={['Units sold', 'Revenue', 'Profit or loss']}
            rows={LEVELS.map((f) => Math.round(r().even.exactUnits * f)).map((u) => [
              formatNumber(u, 0),
              money(u * r().input.price),
              money(u * r().even.contribution - r().input.fixedCosts),
            ])}
          />
        )}
      </Show>
      <ToolContent route="break-even-calculator" copy={copy} />
    </main>
  );
}
