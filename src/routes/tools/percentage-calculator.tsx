import { createSignal, Match, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/percentage-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { percentOf, whatPercent } from '@core/finance/percentage';
import { wholeFromPart } from '@core/finance/percentage-solve';
import copy from '../../catalogue/percentage-calculator/copy';

type Mode = 'of' | 'what' | 'whole';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'of', label: 'X% of Y' },
  { value: 'what', label: 'X is what % of Y' },
  { value: 'whole', label: 'X is P% of what' },
];

const n = (x: number) => formatNumber(x, 4);

/** Percentage Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('percentage-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('of');
  const [pct, setPct] = createSignal('15');
  const [of, setOf] = createSignal('80');
  const [part, setPart] = createSignal('12');
  const [whole, setWhole] = createSignal('80');
  const [share, setShare] = createSignal('20');

  function compute(): CalcSection[] {
    if (mode() === 'of') {
      const p = parseNumber(pct(), 'Percentage');
      const y = parseNumber(of(), 'Number');
      const r = percentOf(p, y);
      return [{ rows: [{ label: 'Answer', value: n(r), hint: `${n(p)}% of ${n(y)} is ${n(r)}. Worked out as ${n(p)} / 100 × ${n(y)}.` }] }];
    }
    if (mode() === 'what') {
      const x = parseNumber(part(), 'Part');
      const y = parseNumber(whole(), 'Whole');
      const r = whatPercent(x, y);
      return [{ rows: [{ label: 'Answer', value: `${n(r)}%`, hint: `${n(x)} is ${n(r)}% of ${n(y)}. Worked out as ${n(x)} / ${n(y)} × 100.` }] }];
    }
    const x = parseNumber(part(), 'Part');
    const p = parseNumber(share(), 'Percentage');
    const r = wholeFromPart(x, p);
    return [{ rows: [{ label: 'Answer', value: n(r), hint: `${n(x)} is ${n(p)}% of ${n(r)}. Worked out as ${n(x)} / ${n(p)} × 100.` }] }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="percent" compute={compute}>
        <CalcModes label="What do you want to find?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Switch>
            <Match when={mode() === 'of'}>
              <CalcField id="percent-pct" label="Percentage (%)" value={pct()} onInput={setPct} inputMode="decimal" />
              <CalcField id="percent-of" label="Number" value={of()} onInput={setOf} inputMode="decimal" hint="The number you are taking a percentage of." />
            </Match>
            <Match when={mode() === 'what'}>
              <CalcField id="percent-part" label="Part" value={part()} onInput={setPart} inputMode="decimal" />
              <CalcField id="percent-whole" label="Whole" value={whole()} onInput={setWhole} inputMode="decimal" />
            </Match>
            <Match when={mode() === 'whole'}>
              <CalcField id="percent-part2" label="Part" value={part()} onInput={setPart} inputMode="decimal" />
              <CalcField id="percent-share" label="Percentage (%)" value={share()} onInput={setShare} inputMode="decimal" hint="The share of the whole that the part is." />
            </Match>
          </Switch>
        </div>
      </CalcTool>
      <ToolContent route="percentage-calculator" copy={copy} />
    </main>
  );
}
