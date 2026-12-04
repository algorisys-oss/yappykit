import { createMemo, createSignal, Index, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Button } from '../../lib/zen';
import { Preview } from '../previews/split-bill';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { splitEvenly, splitByOrder } from '@core/finance/bill-split';
import copy from '../../catalogue/split-bill/copy';

type Mode = 'even' | 'order';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'even', label: 'Evenly' },
  { value: 'order', label: 'By what each person ordered' },
];

/** A table for a big group; past this, split evenly. */
const MAX_PEOPLE = 20;
const RATE = { min: 0, max: 100 };

/** How many decimals the currency pays in: 2 for dollars, 0 for yen. Shares are rounded to that. */
const decimalsFor = (code: string) => new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits ?? 2;

/** Split the Bill (English only; see src/catalogue). */
export default function Tool() {
  useSeo('split-bill', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('even');
  const [bill, setBill] = createSignal('100');
  const [people, setPeople] = createSignal('3');
  const [tip, setTip] = createSignal('');
  const [orders, setOrders] = createSignal<string[]>(['30', '10']);
  const [shared, setShared] = createSignal('');
  const [tax, setTax] = createSignal('10');
  const [orderTip, setOrderTip] = createSignal('20');
  const money = (x: number) => formatMoney(x, currency());

  const setOrder = (i: number, v: string) => setOrders((list) => list.map((o, j) => (j === i ? v : o)));

  const byOrder = createMemo(() => {
    if (mode() !== 'order') return null;
    try {
      return splitByOrder({
        orders: orders().map((o, i) => parseOptional(o, `Person ${i + 1} ordered`, 0, { min: 0 })),
        shared: parseOptional(shared(), 'Shared dishes', 0, { min: 0 }),
        taxPct: parseOptional(tax(), 'Tax', 0, RATE),
        tipPct: parseOptional(orderTip(), 'Tip', 0, RATE),
        decimals: decimalsFor(currency()),
      });
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] {
    if (mode() === 'even') {
      const r = splitEvenly({
        bill: parseNumber(bill(), 'Bill', { min: 0 }),
        tipPct: parseOptional(tip(), 'Tip', 0, RATE),
        people: parseNumber(people(), 'People', { min: 1, max: 1000, integer: true }),
        decimals: decimalsFor(currency()),
      });
      // Group equal shares, so "2 people pay 33.34, 1 pays 33.33" says who covers the odd cent.
      const groups = new Map<number, number>();
      for (const s of r.shares) groups.set(s, (groups.get(s) ?? 0) + 1);
      const rows = [...groups].map(([amount, count]) => ({
        label: groups.size === 1 ? 'Each person pays' : `${count} ${count === 1 ? 'person pays' : 'people pay'}`,
        value: money(amount),
      }));
      if (r.tip > 0) rows.unshift({ label: 'Total with tip', value: money(r.total) });
      return [{ rows, ...(groups.size > 1 ? { note: 'The total does not divide exactly, so some people pay one unit more. The shares add up to the bill.' } : {}) }];
    }
    const r = byOrder();
    if (r instanceof Error) throw r;
    if (!r) return [];
    return [
      {
        rows: [
          { label: 'Food and drink', value: money(r.food) },
          { label: 'Tax', value: money(r.tax) },
          { label: 'Tip', value: money(r.tip) },
          { label: 'Total', value: money(r.total), hint: 'Each person’s share is in the table below.' },
        ],
      },
    ];
  }

  const shareRows = () => {
    const r = byOrder();
    if (!r || r instanceof Error) return null;
    return r.people.map((p, i) => [`Person ${i + 1}`, money(p.food), money(p.tax), money(p.tip), money(p.total)]);
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="split" compute={compute}>
        <CalcModes label="How do you want to split it?" value={mode()} onChange={setMode} options={MODES} />
        <Show
          when={mode() === 'order'}
          fallback={
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcField id="split-bill" label="Bill" value={bill()} onInput={setBill} inputMode="decimal" hint="The total on the bill." />
              <CalcField id="split-people" label="People" value={people()} onInput={setPeople} inputMode="numeric" />
              <CalcField id="split-tip" label="Tip (%), optional" value={tip()} onInput={setTip} inputMode="decimal" />
              <CurrencySelect id="split-currency" value={currency()} onChange={setCurrency} />
            </div>
          }
        >
          <div class="grid gap-4 sm:grid-cols-2">
            {/* Index, not For: typing replaces the string, and For would remount the input and drop focus. */}
            <Index each={orders()}>
              {(o, i) => <CalcField id={`split-order-${i}`} label={`Person ${i + 1} ordered`} value={o()} onInput={(v) => setOrder(i, v)} inputMode="decimal" />}
            </Index>
          </div>
          <div class="flex flex-wrap gap-2">
            <Button onClick={() => setOrders((l) => [...l, ''])} disabled={orders().length >= MAX_PEOPLE}>
              Add a person
            </Button>
            <Button onClick={() => setOrders((l) => l.slice(0, -1))} disabled={orders().length <= 1}>
              Remove the last person
            </Button>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <CalcField id="split-shared" label="Shared dishes, optional" value={shared()} onInput={setShared} inputMode="decimal" hint="Split evenly between everyone." />
            <CalcField id="split-tax" label="Tax (%), optional" value={tax()} onInput={setTax} inputMode="decimal" hint="Leave blank if prices already include tax." />
            <CalcField id="split-order-tip" label="Tip (%), optional" value={orderTip()} onInput={setOrderTip} inputMode="decimal" hint="On the food and drink, before tax." />
            <CurrencySelect id="split-currency-2" value={currency()} onChange={setCurrency} />
          </div>
        </Show>
      </CalcTool>
      <Show when={shareRows()}>
        {(rows) => <CalcTable id="split-shares" caption="Who pays what" headers={['Person', 'Ordered', 'Tax', 'Tip', 'Pays']} rows={rows()} />}
      </Show>
      <ToolContent route="split-bill" copy={copy} />
    </main>
  );
}
