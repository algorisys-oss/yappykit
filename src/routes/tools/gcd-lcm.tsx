import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/gcd-lcm';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { euclidSteps, gcdLcm } from '@core/maths/gcd';
import copy from '../../catalogue/gcd-lcm/copy';

const fmt = (x: bigint) => x.toLocaleString('en');

/** Euclid's working is listed for a pair up to this many steps; past it the list stops helping. */
const MAX_STEPS = 30;

/** GCD and LCM Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('gcd-lcm', copy);
  const [text, setText] = createSignal('12, 18, 30');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const r = gcdLcm(text());
    const sections: CalcSection[] = [
      {
        title: 'Results',
        rows: [
          {
            label: 'GCD (greatest common divisor)',
            value: fmt(r.gcd),
            hint: r.coprime ? 'The numbers are coprime: 1 is the only whole number that divides them all.' : `The largest whole number that divides every one. Also called the HCF or GCF.`,
          },
          {
            label: 'LCM (least common multiple)',
            value: fmt(r.lcm),
            hint: r.lcm === 0n ? 'A list with 0 in it has 0 as its only common multiple.' : 'The smallest positive whole number every one divides.',
          },
        ],
        note: `For ${r.numbers.length.toLocaleString('en')} numbers. Signs are ignored, so -12 counts as 12.`,
      },
    ];
    if (r.numbers.length === 2) {
      const steps = euclidSteps(r.numbers[0]!, r.numbers[1]!);
      if (steps.length > 0 && steps.length <= MAX_STEPS) {
        sections.push({
          title: "Euclid's algorithm",
          rows: steps.map((s, i) => ({ label: `Step ${i + 1}`, value: `${fmt(s.a)} = ${fmt(s.b)} × ${fmt(s.quotient)} + ${fmt(s.remainder)}` })),
          note: `Divide, then divide the divisor by the remainder, until the remainder is 0. The last divisor, ${fmt(r.gcd)}, is the GCD.`,
        });
      }
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gcd-lcm" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="gcd" compute={compute} empty="Enter two or more whole numbers to see their GCD and LCM.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="gcd-input">
            Whole numbers
          </label>
          <textarea
            id="gcd-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="gcd-input-hint"
            class="box-border h-24 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="gcd-input-hint" class="mt-1 text-xs text-muted">
            Two or more, separated by commas, spaces or new lines. Two numbers also show Euclid's working step by step.
          </p>
        </div>
      </CalcTool>
      <ToolContent route="gcd-lcm" copy={copy} />
    </main>
  );
}
