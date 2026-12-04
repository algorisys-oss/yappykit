/**
 * The worked solution for ax² + bx + c = 0, line by line, as it would be
 * written in an exercise book. The roots themselves come from quadratic.ts,
 * whose numerically careful formula is more accurate than redoing (−b ± √D) / 2a
 * here; the working only shows how they are reached.
 */
import { formatResult } from './expression';
import { solveQuadratic, type QuadraticResult } from './quadratic';

const MINUS = '−' as const;

/** Six decimal places is plenty to read; formatResult takes over for the very large and very small. */
function num(x: number): string {
  const abs = Math.abs(x);
  const text = abs >= 1e9 || (abs > 0 && abs < 1e-6) ? formatResult(x) : String(Math.round(x * 1e6) / 1e6);
  return (text === '-0' ? '0' : text).replace(/-/g, MINUS);
}

const paren = (x: number) => (x < 0 ? `(${num(x)})` : num(x));

function term(k: number, variable: string, first: boolean): string {
  const mag = Math.abs(k) === 1 && variable ? '' : num(Math.abs(k));
  const sign = k < 0 ? (first ? MINUS : ` ${MINUS} `) : first ? '' : ' + ';
  return `${sign}${mag}${variable}`;
}

export function formatEquation(a: number, b: number, c: number): string {
  const parts: string[] = [];
  for (const [k, v] of [[a, 'x²'], [b, 'x'], [c, '']] as const) {
    if (k !== 0) parts.push(term(k, v, parts.length === 0));
  }
  return `${parts.join('') || '0'} = 0`;
}

function complexText(re: number, im: number, sign: '+' | typeof MINUS): string {
  const imag = `${im === 1 ? '' : num(im)}i`;
  if (re === 0) return sign === '+' ? imag : `${MINUS}${imag}`;
  return `${num(re)} ${sign} ${imag}`;
}

export function quadraticWorking(a: number, b: number, c: number): string[] {
  const r = solveQuadratic(a, b, c);
  if (r.kind === 'linear') {
    return [
      'a = 0, so this is a straight line, not a parabola: bx + c = 0.',
      `x = −c / b = ${num(-c)} / ${paren(b)} = ${num(r.roots[0]!)}`,
    ];
  }
  const D = r.discriminant!;
  const steps = [
    `a = ${num(a)}, b = ${num(b)}, c = ${num(c)}`,
    `D = b² − 4ac = ${paren(b)}² − 4 × ${paren(a)} × ${paren(c)} = ${num(b * b)} − ${paren(4 * a * c)} = ${num(D)}`,
  ];
  const twoA = num(2 * a);

  if (r.kind === 'one-real') {
    steps.push('D = 0, so there is one repeated root.', `x = −b / 2a = ${num(-b)} / ${twoA} = ${num(r.roots[0]!)}`);
    return steps;
  }

  if (r.kind === 'complex') {
    const { re, im } = r.complex!;
    const root = Math.sqrt(-D);
    steps.push(
      'D < 0, so there are two complex roots.',
      `x = (−b ± √D) / 2a = (${num(-b)} ± √${num(D)}) / ${twoA} = (${num(-b)} ± ${root === 1 ? '' : num(root)}i) / ${twoA}`,
      `x = ${complexText(re, im, '+')} or x = ${complexText(re, im, MINUS)}`,
    );
    return steps;
  }

  // With a > 0 the "+" root is the larger one; with a < 0, dividing by 2a flips that.
  const [lo, hi] = [Math.min(...r.roots), Math.max(...r.roots)];
  const [plus, minus] = a > 0 ? [hi, lo] : [lo, hi];
  const root = num(Math.sqrt(D));
  steps.push(
    'D > 0, so there are two real roots.',
    `x = (−b ± √D) / 2a = (${num(-b)} ± √${num(D)}) / ${twoA}`,
    `x = (${num(-b)} + ${root}) / ${twoA} = ${num(plus)} or x = (${num(-b)} ${MINUS} ${root}) / ${twoA} = ${num(minus)}`,
  );
  return steps;
}

/** The answer alone: "x = 2 or x = −0.5". */
export function rootsLine(r: QuadraticResult): string {
  if (r.kind === 'complex') return `x = ${complexText(r.complex!.re, r.complex!.im, '+')} or x = ${complexText(r.complex!.re, r.complex!.im, MINUS)}`;
  if (r.kind === 'one-real') return `x = ${num(r.roots[0]!)} (twice)`;
  return r.roots.map((x) => `x = ${num(x)}`).join(' or ');
}
