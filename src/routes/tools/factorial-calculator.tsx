import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/factorial-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { factorial } from '@core/maths/factorial';
import copy from '../../catalogue/factorial-calculator/copy';

/** Factorial Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('factorial-calculator', copy);
  const [n, setN] = createSignal('25');

  function compute(): CalcSection[] | null {
    if (n().trim() === '') return null;
    const r = factorial(n());
    return [
      {
        title: `${r.n.toLocaleString('en')}!`,
        rows: [
          { label: 'Exact value', value: r.value, hint: r.n <= 1 ? 'By definition, 0! and 1! are both 1.' : `1 × 2 × 3 × … × ${r.n.toLocaleString('en')}, every digit.` },
          { label: 'Digits', value: r.digits.toLocaleString('en') },
          { label: 'Trailing zeros', value: r.trailingZeros.toLocaleString('en'), hint: 'One for each factor of 5 in 1 to n, since 2s are always plentiful.' },
          { label: 'Scientific notation', value: r.scientific },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="factorial-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="factorial" compute={compute} empty="Enter a whole number to see its factorial.">
        <CalcField id="factorial-n" label="Number (n)" value={n()} onInput={setN} inputMode="numeric" hint="A whole number from 0 to 10,000." />
      </CalcTool>
      <ToolContent route="factorial-calculator" copy={copy} />
    </main>
  );
}
