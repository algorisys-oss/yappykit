import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/modulo-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { modulo, type Division } from '@core/maths/modulo';
import { readWhole } from '@core/maths/whole';
import copy from '../../catalogue/modulo-calculator/copy';

const fmt = (x: bigint) => x.toLocaleString('en');
const paren = (x: bigint) => (x < 0n ? `(${fmt(x)})` : fmt(x));

/** Modulo Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('modulo-calculator', copy);
  const [a, setA] = createSignal('-7');
  const [n, setN] = createSignal('3');

  function compute(): CalcSection[] | null {
    if (a().trim() === '' || n().trim() === '') return null;
    const x = readWhole(a(), 'The dividend');
    const d = readWhole(n(), 'The divisor');
    const r = modulo(x, d);
    const check = (c: Division) => `${paren(d)} × ${paren(c.quotient)} + ${paren(c.remainder)} = ${fmt(x)}`;
    const agree = r.truncated.remainder === r.floored.remainder && r.floored.remainder === r.euclidean.remainder;
    return [
      {
        title: `${fmt(x)} mod ${fmt(d)}`,
        rows: [
          {
            label: 'Remainder (%, C, Java, JavaScript)',
            value: fmt(r.truncated.remainder),
            hint: `Takes the sign of the dividend. Quotient ${fmt(r.truncated.quotient)}, rounded toward zero. ${check(r.truncated)}.`,
          },
          {
            label: 'Modulo (Python %, Excel MOD)',
            value: fmt(r.floored.remainder),
            hint: `Takes the sign of the divisor. Quotient ${fmt(r.floored.quotient)}, rounded down. ${check(r.floored)}.`,
          },
          {
            label: 'Euclidean (never negative)',
            value: fmt(r.euclidean.remainder),
            hint: `Always 0 or more. Quotient ${fmt(r.euclidean.quotient)}. ${check(r.euclidean)}.`,
          },
        ],
        note: agree
          ? 'All three agree here. They only differ when the dividend or the divisor is negative.'
          : 'These differ because a number is negative. Pick the row that matches the language or spreadsheet you are checking.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="modulo-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="modulo" compute={compute} empty="Enter two whole numbers to see the remainder.">
        <CalcField id="modulo-a" label="Dividend (a)" value={a()} onInput={setA} hint="The number being divided. Negative numbers and numbers of any length up to 10,000 digits work." />
        <CalcField id="modulo-n" label="Divisor (n)" value={n()} onInput={setN} hint="The number to divide by. Not 0." />
      </CalcTool>
      <ToolContent route="modulo-calculator" copy={copy} />
    </main>
  );
}
