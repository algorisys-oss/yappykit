import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/commission-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { commission, salesForEarnings, type Tier } from '@core/finance/commission';
import copy from '../../catalogue/commission-calculator/copy';

type Mode = 'flat' | 'tiered';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'flat', label: 'Flat rate' },
  { value: 'tiered', label: 'Tiered rates' },
];

const RATE = { min: 0, max: 100 };
const pct = (n: number) => `${formatNumber(n, 2)}%`;

/** Commission Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('commission-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [mode, setMode] = createSignal<Mode>('flat');
  const [sales, setSales] = createSignal('60,000');
  const [base, setBase] = createSignal('');
  const [goal, setGoal] = createSignal('');
  const [flat, setFlat] = createSignal('5');
  const [rate1, setRate1] = createSignal('5');
  const [end1, setEnd1] = createSignal('10,000');
  const [rate2, setRate2] = createSignal('8');
  const [end2, setEnd2] = createSignal('50,000');
  const [rate3, setRate3] = createSignal('10');

  function tiers(): Tier[] {
    if (mode() === 'flat') return [{ upTo: Infinity, ratePct: parseNumber(flat(), 'Commission rate', RATE) }];
    const first = { upTo: parseNumber(end1(), 'Tier 1 ends at', { min: 0 }), ratePct: parseNumber(rate1(), 'Tier 1 rate', RATE) };
    const second = parseNumber(rate2(), 'Tier 2 rate', RATE);
    // A blank second end means a two-tier plan: tier 2 runs on for ever.
    if (end2().trim() === '') return [first, { upTo: Infinity, ratePct: second }];
    return [first, { upTo: parseNumber(end2(), 'Tier 2 ends at', { min: 0 }), ratePct: second }, { upTo: Infinity, ratePct: parseNumber(rate3(), 'Rate above tier 2', RATE) }];
  }

  const result = createMemo(() => {
    try {
      const plan = tiers();
      const pay = parseOptional(base(), 'Base pay', 0, { min: 0 });
      const target = parseOptional(goal(), 'Earnings goal', 0, { min: 0 });
      return {
        plan,
        pay,
        target,
        ...commission(parseNumber(sales(), 'Sales', { min: 0 }), plan, pay),
        needed: target > 0 ? salesForEarnings(plan, target, pay) : null,
      };
    } catch (err) {
      return err as Error;
    }
  });

  const ok = () => {
    const r = result();
    return r instanceof Error ? null : r;
  };
  const money = (n: number) => formatMoney(n, currency());
  const range = (from: number, upTo: number) => (upTo === Infinity ? `Over ${money(from)}` : `${money(from)} to ${money(upTo)}`);

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const rows = [
      { label: 'Commission', value: money(r.commission) },
      { label: 'Total earnings', value: money(r.total), ...(r.pay > 0 ? { hint: `${money(r.pay)} base pay plus commission.` } : {}) },
      { label: 'Effective rate', value: pct(r.effectivePct), hint: 'Commission as a share of all sales.' },
    ];
    if (r.needed !== null) rows.push({ label: `Sales for ${money(r.target)} earnings`, value: money(r.needed) });
    return [{ rows, note: 'Before tax and deductions. Check your plan for caps, draws and clawbacks.' }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="commission-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="commission" compute={compute}>
        <CalcModes label="How is commission paid?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="commission-sales" label="Sales" value={sales()} onInput={setSales} inputMode="decimal" hint="Total sales for the period." />
          <Show
            when={mode() === 'tiered'}
            fallback={<CalcField id="commission-flat" label="Commission rate (%)" value={flat()} onInput={setFlat} inputMode="decimal" />}
          >
            <CalcField id="commission-rate1" label="Tier 1 rate (%)" value={rate1()} onInput={setRate1} inputMode="decimal" />
            <CalcField id="commission-end1" label="Tier 1 ends at" value={end1()} onInput={setEnd1} inputMode="decimal" />
            <CalcField id="commission-rate2" label="Tier 2 rate (%)" value={rate2()} onInput={setRate2} inputMode="decimal" />
            <CalcField id="commission-end2" label="Tier 2 ends at" value={end2()} onInput={setEnd2} inputMode="decimal" hint="Leave blank for a two-tier plan." />
            <Show when={end2().trim() !== ''}>
              <CalcField id="commission-rate3" label="Rate above tier 2 (%)" value={rate3()} onInput={setRate3} inputMode="decimal" />
            </Show>
          </Show>
          <CalcField id="commission-base" label="Base pay (optional)" value={base()} onInput={setBase} inputMode="decimal" placeholder="0" />
          <CalcField
            id="commission-goal"
            label="Earnings goal (optional)"
            value={goal()}
            onInput={setGoal}
            inputMode="decimal"
            hint="Total pay you want. Shows the sales it takes."
          />
          <CurrencySelect id="commission-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={mode() === 'tiered' && ok()}>
        {(r) => (
          <CalcTable
            id="commission-tiers"
            caption="Tier by tier"
            headers={['Sales band', 'Rate', 'Sales in band', 'Commission']}
            rows={r().bands.map((b) => [range(b.from, b.upTo), pct(b.ratePct), money(b.sales), money(b.commission)])}
          />
        )}
      </Show>
      <ToolContent route="commission-calculator" copy={copy} />
    </main>
  );
}
