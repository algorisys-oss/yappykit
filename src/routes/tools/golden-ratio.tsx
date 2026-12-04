import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/golden-ratio';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { cssNumber } from '@core/css/length';
import { goldenScale, goldenSplit, PHI } from '@core/maths/golden';
import copy from '../../catalogue/golden-ratio/copy';

const n = (x: number) => formatNumber(x, 2);

/** Golden Ratio Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('golden-ratio', copy);
  const [length, setLength] = createSignal('960');
  const [base, setBase] = createSignal('16');

  /** The golden type scale, or null while the base is not a usable number. */
  const scale = () => {
    try {
      return goldenScale(parseNumber(base(), 'Base font size', { min: 1, max: 1000 }), 2, 4);
    } catch {
      return null;
    }
  };

  function compute(): CalcSection[] | null {
    if (length().trim() === '') return null;
    const total = parseNumber(length(), 'Length', { min: Number.MIN_VALUE });
    const s = goldenSplit(total);
    return [
      {
        title: `Split ${n(total)} by the golden ratio`,
        rows: [
          { label: 'Longer part', value: n(s.longer), hint: `${n((s.longer / total) * 100)}% of the whole.` },
          { label: 'Shorter part', value: n(s.shorter), hint: `${n((s.shorter / total) * 100)}% of the whole.` },
        ],
        note: `The whole is to the longer part as the longer part is to the shorter: both are ${formatNumber(PHI, 3)}.`,
      },
      {
        title: `Grow or shrink ${n(total)} by φ`,
        rows: [
          { label: 'Times φ', value: n(total * PHI), hint: 'The long side of a golden rectangle with this as its short side.' },
          { label: 'Divided by φ', value: n(total / PHI), hint: 'The short side of a golden rectangle with this as its long side.' },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="golden-ratio" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="golden" compute={compute} empty="Type a length, such as 960.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="golden-length" label="Length" value={length()} onInput={setLength} inputMode="decimal" hint="A page width, a canvas, a line: any unit." />
          <CalcField id="golden-base" label="Base font size (px)" value={base()} onInput={setBase} inputMode="decimal" hint="For the golden type scale below." />
        </div>
      </CalcTool>
      <Show when={scale()}>
        {(steps) => (
          <CalcTable
            id="golden-scale"
            caption="Golden type scale"
            headers={['Step', 'Pixels', 'rem at 16px']}
            rows={steps().map((s) => [s.step === 0 ? 'Body' : s.step > 0 ? `+${s.step}` : String(s.step), `${n(s.value)}px`, `${cssNumber(s.value / 16)}rem`])}
          />
        )}
      </Show>
      <ToolContent route="golden-ratio" copy={copy} />
    </main>
  );
}
