import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/quadratic-solver';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { formatResult } from '@core/maths/expression';
import { solveQuadratic } from '@core/maths/quadratic';
import { formatEquation, quadraticWorking, rootsLine } from '@core/maths/quadratic-steps';
import copy from '../../catalogue/quadratic-solver/copy';

const minus = (s: string) => s.replace(/-/g, '−');

/** Quadratic Equation Solver (English only; see src/catalogue). */
export default function Tool() {
  useSeo('quadratic-solver', copy);
  const [a, setA] = createSignal('1');
  const [b, setB] = createSignal('-5');
  const [c, setC] = createSignal('6');

  function compute(): CalcSection[] {
    const A = parseNumber(a(), 'a');
    const B = parseNumber(b(), 'b');
    const C = parseNumber(c(), 'c');
    const r = solveQuadratic(A, B, C);
    const rows: CalcRow[] = [
      { label: 'Equation', value: formatEquation(A, B, C) },
      { label: r.kind === 'complex' ? 'Complex roots' : r.kind === 'linear' ? 'Solution' : 'Roots', value: rootsLine(r) },
    ];
    if (r.exact) rows.push({ label: 'Exact form', value: r.exact });
    if (r.factored) rows.push({ label: 'Factored form', value: `${r.factored} = 0` });
    if (r.discriminant !== null) {
      rows.push({ label: 'Discriminant', value: minus(formatResult(r.discriminant)), hint: 'b² − 4ac. Positive: two real roots. Zero: one. Negative: two complex roots.' });
    }
    if (r.vertex) {
      rows.push({
        label: 'Vertex',
        value: minus(`(${formatResult(r.vertex.x)}, ${formatResult(r.vertex.y)})`),
        hint: A > 0 ? 'The lowest point of the parabola.' : 'The highest point of the parabola.',
      });
    }
    return [
      { rows, note: 'Decimal roots are rounded to 6 places in the working.' },
      { title: 'Working', rows: quadraticWorking(A, B, C).map((s, i) => ({ label: `Step ${i + 1}`, value: s })) },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="quadratic-solver" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="quadratic" compute={compute}>
        <p class="m-0 font-mono text-sm text-fg">ax² + bx + c = 0</p>
        <div class="grid gap-4 sm:grid-cols-3">
          <CalcField id="quadratic-a" label="a (number before x²)" value={a()} onInput={setA} inputMode="decimal" />
          <CalcField id="quadratic-b" label="b (number before x)" value={b()} onInput={setB} inputMode="decimal" />
          <CalcField id="quadratic-c" label="c (the number on its own)" value={c()} onInput={setC} inputMode="decimal" />
        </div>
        <p class="m-0 text-xs text-muted">For x² − 9 = 0, type a = 1, b = 0 and c = −9. Move every term to one side first.</p>
      </CalcTool>
      <ToolContent route="quadratic-solver" copy={copy} />
    </main>
  );
}
