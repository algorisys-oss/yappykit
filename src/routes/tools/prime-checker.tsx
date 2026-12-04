import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/prime-checker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { checkPrime, type PrimeCheck, type PrimeFactor } from '@core/maths/primes';
import copy from '../../catalogue/prime-checker/copy';

const fmt = (x: bigint) => x.toLocaleString('en');
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k: number) => String(k).replace(/\d/g, (d) => SUPERSCRIPT[Number(d)]!);

function factorString(factors: PrimeFactor[]): string {
  return factors.map((f) => `${f.prime}${f.power > 1 ? sup(f.power) : ''}`).join(' × ');
}

function verdict(r: PrimeCheck): CalcRow {
  if (r.prime) return { label: 'Prime?', value: 'Yes, it is prime', hint: `Only 1 and ${fmt(r.n)} divide it evenly.` };
  if (r.n < 2n) return { label: 'Prime?', value: 'No', hint: `${r.n} is neither prime nor composite: a prime needs exactly two divisors, 1 and itself.` };
  return { label: 'Prime?', value: 'No, it is composite', hint: `The smallest prime that divides it is ${fmt(r.factors[0]!.prime)}.` };
}

/** Prime Number Checker (English only; see src/catalogue). */
export default function Tool() {
  useSeo('prime-checker', copy);
  const [n, setN] = createSignal('91');

  function compute(): CalcSection[] | null {
    if (n().trim() === '') return null;
    const r = checkPrime(n());
    const rows: CalcRow[] = [verdict(r)];
    if (r.n >= 2n && !r.prime) {
      const divisors = r.factors.reduce((count, f) => count * BigInt(f.power + 1), 1n);
      rows.push(
        {
          label: 'Prime factorisation',
          value: factorString(r.factors),
          hint: r.factors.some((f) => f.power > 1) ? `Written plainly: ${r.factors.map((f) => (f.power > 1 ? `${f.prime}^${f.power}` : `${f.prime}`)).join(' × ')}` : undefined,
        },
        { label: 'Number of divisors', value: fmt(divisors), hint: 'Counting 1 and the number itself.' },
      );
    }
    rows.push(
      { label: 'Previous prime', value: r.previous === null ? 'None' : fmt(r.previous), hint: r.previous === null ? '2 is the smallest prime.' : undefined },
      { label: 'Next prime', value: fmt(r.next) },
    );
    return [{ title: fmt(r.n), rows }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="prime-checker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="prime" compute={compute} empty="Enter a whole number to check whether it is prime.">
        <CalcField id="prime-n" label="Number" value={n()} onInput={setN} inputMode="numeric" hint="A whole number up to 20 digits. Commas and spaces are ignored." />
      </CalcTool>
      <ToolContent route="prime-checker" copy={copy} />
    </main>
  );
}
