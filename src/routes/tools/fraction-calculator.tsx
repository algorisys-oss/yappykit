import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/fraction-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  calculateFractions,
  convertFraction,
  formatDecimal,
  formatFraction,
  formatMixed,
  type FractionAnswer,
  type FractionOp,
} from '@core/maths/fraction';
import copy from '../../catalogue/fraction-calculator/copy';

type Mode = 'calculate' | 'convert';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'calculate', label: 'Two fractions' },
  { value: 'convert', label: 'Simplify or convert' },
];

const OPS: ReadonlyArray<{ value: FractionOp; label: string }> = [
  { value: '+', label: 'Add (+)' },
  { value: '-', label: 'Subtract (−)' },
  { value: '×', label: 'Multiply (×)' },
  { value: '÷', label: 'Divide (÷)' },
];

function sections(r: FractionAnswer): CalcSection[] {
  const f = r.result;
  const mixed = formatMixed(f);
  const rows = [{ label: 'Answer', value: formatFraction(f) }];
  if (mixed !== formatFraction(f)) rows.push({ label: 'Mixed number', value: mixed });
  rows.push({ label: 'Decimal', value: formatDecimal(f) });
  rows.push({ label: 'Percent', value: `${formatDecimal({ n: f.n * 100n, d: f.d })}%` });
  return [
    { rows, note: 'Digits in brackets repeat for ever: 0.(3) is 0.333…' },
    { title: 'Working', rows: r.steps.map((s, i) => ({ label: `Step ${i + 1}`, value: s })) },
  ];
}

/** Fraction Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('fraction-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('calculate');
  const [left, setLeft] = createSignal('1/2');
  const [op, setOp] = createSignal<FractionOp>('+');
  const [right, setRight] = createSignal('1/3');
  const [single, setSingle] = createSignal('0.375');

  function compute(): CalcSection[] | null {
    if (mode() === 'convert') {
      if (single().trim() === '') return null;
      return sections(convertFraction(single()));
    }
    if (left().trim() === '' || right().trim() === '') return null;
    return sections(calculateFractions(left(), op(), right()));
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="fraction-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="fraction" compute={compute} empty="Type a fraction to see the answer and the working.">
        <CalcModes label="What do you want to do" value={mode()} onChange={setMode} options={MODES} />
        <Show
          when={mode() === 'calculate'}
          fallback={
            <CalcField
              id="fraction-single"
              label="Fraction, mixed number or decimal"
              value={single()}
              onInput={setSingle}
              hint="Such as 6/8, 2 1/4, 0.375, or 0.(3) for a repeating decimal."
            />
          }
        >
          <div class="grid gap-4 sm:grid-cols-3">
            <CalcField id="fraction-left" label="First fraction" value={left()} onInput={setLeft} />
            <CalcSelect id="fraction-op" label="Operation" value={op()} onChange={setOp} options={OPS} />
            <CalcField id="fraction-right" label="Second fraction" value={right()} onInput={setRight} />
          </div>
          <p class="text-xs text-muted">Write a mixed number with a space: 1 1/2. Decimals such as 0.25 work too.</p>
        </Show>
      </CalcTool>
      <ToolContent route="fraction-calculator" copy={copy} />
    </main>
  );
}
