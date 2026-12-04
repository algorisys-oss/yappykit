import { createSignal, Match, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/percentage-change';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { percentChange, percentDifference } from '@core/finance/percentage';
import { applyChange, beforeChange } from '@core/finance/percentage-solve';
import copy from '../../catalogue/percentage-change/copy';

type Mode = 'change' | 'difference' | 'apply' | 'before';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'change', label: 'Change from A to B' },
  { value: 'difference', label: 'Difference' },
  { value: 'apply', label: 'Increase or decrease by %' },
  { value: 'before', label: 'Value before a change' },
];

const n = (x: number) => formatNumber(x, 4);
const signed = (x: number) => `${x > 0 ? '+' : ''}${formatNumber(x, 2)}%`;
const word = (x: number) => (x > 0 ? 'An increase' : x < 0 ? 'A decrease' : 'No change');

/** Percentage Change Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('percentage-change', copy);
  const [mode, setMode] = createSignal<Mode>('change');
  const [from, setFrom] = createSignal('80');
  const [to, setTo] = createSignal('100');
  const [value, setValue] = createSignal('80');
  const [pct, setPct] = createSignal('25');

  function compute(): CalcSection[] {
    const m = mode();
    if (m === 'change') {
      const a = parseNumber(from(), 'From');
      const b = parseNumber(to(), 'To');
      const c = percentChange(a, b);
      const rows = [
        { label: 'Percentage change', value: signed(c), hint: `${word(c)} of ${formatNumber(Math.abs(c), 2)}%, measured against ${n(a)}.` },
        { label: 'Difference', value: n(b - a) },
      ];
      if (b !== 0) rows.push({ label: `Back from ${n(b)} to ${n(a)}`, value: signed(percentChange(b, a)), hint: 'Not the same size, because the starting value is different.' });
      return [{ rows }];
    }
    if (m === 'difference') {
      const a = parseNumber(from(), 'First value');
      const b = parseNumber(to(), 'Second value');
      return [
        {
          rows: [{ label: 'Percentage difference', value: `${formatNumber(percentDifference(a, b), 2)}%`, hint: `The gap of ${n(Math.abs(a - b))}, against the average of the two, ${n((Math.abs(a) + Math.abs(b)) / 2)}.` }],
          note: 'Use this when neither value came first. If one is the old value and one the new, use "Change from A to B".',
        },
      ];
    }
    const v = parseNumber(value(), m === 'apply' ? 'Starting value' : 'Value after the change');
    const p = parseNumber(pct(), 'Change (%)');
    if (m === 'apply') {
      const r = applyChange(v, p);
      return [{ rows: [{ label: 'New value', value: n(r), hint: `${n(v)} ${p >= 0 ? 'plus' : 'minus'} ${formatNumber(Math.abs(p), 4)}% is ${n(r)}.` }] }];
    }
    const r = beforeChange(v, p);
    return [
      {
        rows: [{ label: 'Value before the change', value: n(r), hint: `${n(r)} ${p >= 0 ? 'plus' : 'minus'} ${formatNumber(Math.abs(p), 4)}% is ${n(v)}.` }],
        note: `Not ${n(applyChange(v, -p))}: taking the same percentage back off the new value does not return to the start.`,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="pchange" compute={compute}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Switch>
            <Match when={mode() === 'change'}>
              <CalcField id="pchange-from" label="From" value={from()} onInput={setFrom} inputMode="decimal" hint="The old or starting value." />
              <CalcField id="pchange-to" label="To" value={to()} onInput={setTo} inputMode="decimal" hint="The new value." />
            </Match>
            <Match when={mode() === 'difference'}>
              <CalcField id="pchange-a" label="First value" value={from()} onInput={setFrom} inputMode="decimal" />
              <CalcField id="pchange-b" label="Second value" value={to()} onInput={setTo} inputMode="decimal" />
            </Match>
            <Match when={mode() === 'apply'}>
              <CalcField id="pchange-value" label="Starting value" value={value()} onInput={setValue} inputMode="decimal" />
              <CalcField id="pchange-pct" label="Change (%)" value={pct()} onInput={setPct} inputMode="decimal" hint="Put a minus sign in front for a decrease, as in -20." />
            </Match>
            <Match when={mode() === 'before'}>
              <CalcField id="pchange-after" label="Value after the change" value={value()} onInput={setValue} inputMode="decimal" />
              <CalcField id="pchange-pct2" label="Change (%)" value={pct()} onInput={setPct} inputMode="decimal" hint="Put a minus sign in front for a decrease, as in -20." />
            </Match>
          </Switch>
        </div>
      </CalcTool>
      <ToolContent route="percentage-change" copy={copy} />
    </main>
  );
}
