import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/exponent-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { nthRoot, power, type PowerResult } from '@core/maths/power';
import copy from '../../catalogue/exponent-calculator/copy';

type Mode = 'power' | 'root';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'power', label: 'A power (xⁿ)' },
  { value: 'root', label: 'A root (ⁿ√x)' },
];

function rows(r: PowerResult): CalcRow[] {
  const out: CalcRow[] = [
    {
      label: 'Answer',
      value: r.value,
      hint: r.exact ? 'Exact: every digit is shown.' : 'Rounded to 10 significant digits.',
    },
  ];
  if (r.digits !== null) out.push({ label: 'Digits', value: r.digits.toLocaleString('en') });
  if (r.scientific !== null && r.scientific !== r.value) out.push({ label: 'Scientific notation', value: r.scientific });
  return out;
}

/** Exponent Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('exponent-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('power');
  const [base, setBase] = createSignal('2');
  const [exponent, setExponent] = createSignal('10');
  const [radicand, setRadicand] = createSignal('27');
  const [root, setRoot] = createSignal('3');

  function compute(): CalcSection[] | null {
    if (mode() === 'power') {
      if (base().trim() === '' || exponent().trim() === '') return null;
      return [{ title: `${base().trim()} to the power ${exponent().trim()}`, rows: rows(power(base(), exponent())) }];
    }
    if (radicand().trim() === '' || root().trim() === '') return null;
    return [{ title: `Root ${root().trim()} of ${radicand().trim()}`, rows: rows(nthRoot(radicand(), root())) }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="exponent-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="exponent" compute={compute} empty="Enter both numbers to see the answer.">
        <CalcModes label="Work out" value={mode()} onChange={setMode} options={MODES} />
        <Show
          when={mode() === 'power'}
          fallback={
            <>
              <CalcField id="exponent-radicand" label="Number" value={radicand()} onInput={setRadicand} hint="The number to take the root of. A negative number has an odd root only." />
              <CalcField id="exponent-root" label="Root" value={root()} onInput={setRoot} inputMode="numeric" hint="2 for a square root, 3 for a cube root, or any whole number." />
            </>
          }
        >
          <CalcField id="exponent-base" label="Base" value={base()} onInput={setBase} hint="Any number: whole, decimal or negative." />
          <CalcField id="exponent-power" label="Exponent" value={exponent()} onInput={setExponent} hint="Negative and decimal exponents work too: 0.5 is a square root." />
        </Show>
      </CalcTool>
      <ToolContent route="exponent-calculator" copy={copy} />
    </main>
  );
}
