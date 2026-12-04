import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/logarithm-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { logarithm } from '@core/maths/logarithm';
import { formatReal } from '@core/maths/power';
import copy from '../../catalogue/logarithm-calculator/copy';

/** Logarithm Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('logarithm-calculator', copy);
  const [x, setX] = createSignal('1000');
  const [base, setBase] = createSignal('10');

  function compute(): CalcSection[] | null {
    if (x().trim() === '' || base().trim() === '') return null;
    const r = logarithm(x(), base());
    const b = base().trim();
    const answer = formatReal(r.value);
    return [
      {
        title: `Log base ${b} of ${x().trim()}`,
        rows: [
          {
            label: b === 'e' ? 'ln' : `log base ${b}`,
            value: answer,
            hint: r.wholePower ? `Exact: ${b} to the power ${answer} is ${x().trim()}.` : `${b} to the power ${answer} gives ${x().trim()}, to 10 significant digits.`,
          },
        ],
      },
      {
        title: 'The usual bases',
        rows: [
          { label: 'ln (base e)', value: formatReal(r.ln), hint: 'The natural logarithm. e is about 2.718281828.' },
          { label: 'log₁₀ (base 10)', value: formatReal(r.log10), hint: 'The common logarithm, the LOG key on most calculators.' },
          { label: 'log₂ (base 2)', value: formatReal(r.log2), hint: 'The binary logarithm: how many times x halves down to 1.' },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="logarithm-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="log" compute={compute} empty="Enter a number and a base to see the logarithm.">
        <CalcField id="log-x" label="Number" value={x()} onInput={setX} inputMode="decimal" hint="Greater than 0. Scientific notation such as 6.02e23 works." />
        <CalcField id="log-base" label="Base" value={base()} onInput={setBase} hint="Any number greater than 0 except 1. Type e for the natural logarithm." />
      </CalcTool>
      <ToolContent route="logarithm-calculator" copy={copy} />
    </main>
  );
}
