/**
 * The Proportion Calculator: a/b = c/d with any one of the four terms missing,
 * solved by cross-multiplying, with each line of the working.
 *
 * The arithmetic is ratio.ts's solveProportion; this decides which terms go
 * where and checks the zeros first, so the visitor reads a message about their
 * own equation rather than about "the first term".
 */
import { formatResult } from './expression';
import { solveProportion } from './ratio';

export type Term = 'a' | 'b' | 'c' | 'd';
export type ProportionInput = Record<Term, number | null>;

export interface ProportionAnswer {
  missing: Term;
  value: number;
  steps: string[];
}

const TERMS: readonly Term[] = ['a', 'b', 'c', 'd'];
const num = (n: number) => formatResult(n);
const factor = (n: number) => (n < 0 ? `(${num(n)})` : num(n));

export function solveFor(input: ProportionInput): ProportionAnswer {
  const blanks = TERMS.filter((t) => input[t] === null);
  if (blanks.length === 0) throw new Error('Leave one box empty: that is the term to solve for.');
  if (blanks.length > 1) throw new Error('Fill in three of the four boxes and leave one empty.');
  const missing = blanks[0]!;
  for (const t of ['b', 'd'] as const) {
    if (input[t] === 0) throw new Error(`${t} cannot be 0: the bottom of a fraction cannot be 0.`);
  }

  const show = (t: Term) => (t === missing ? 'x' : num(input[t]!));
  const { a, b, c, d } = input;
  // Cross-multiplied, a × d = b × c. k is the known number beside x; p is the product on the other side.
  const [k, p, value] =
    missing === 'a' ? [d!, b! * c!, () => solveProportion(d!, b!, c!)]
    : missing === 'b' ? [c!, a! * d!, () => solveProportion(c!, a!, d!)]
    : missing === 'c' ? [b!, a! * d!, () => solveProportion(b!, a!, d!)]
    : [a!, b! * c!, () => solveProportion(a!, b!, c!)];

  const left = missing === 'a' || missing === 'd' ? `${show('a')} × ${missing === 'd' ? 'x' : factor(d!)}` : `${factor(a!)} × ${factor(d!)}`;
  const right = missing === 'b' || missing === 'c' ? `${missing === 'b' ? 'x' : factor(b!)} × ${missing === 'c' ? 'x' : factor(c!)}` : `${factor(b!)} × ${factor(c!)}`;
  const steps = [`${show('a')}/${show('b')} = ${show('c')}/${show('d')}`, `${left} = ${right}`, `${k === 1 ? '' : num(k)}x = ${num(p)}`];

  if (k === 0) {
    if (p === 0) throw new Error('Every value of x works here, because both sides are 0 whatever x is.');
    throw new Error(`There is no value of x: the x side is always 0, and the other side is ${num(p)}.`);
  }
  const x = value();
  if ((missing === 'b' || missing === 'd') && x === 0) {
    throw new Error('x would be 0, and the bottom of a fraction cannot be 0, so there is no answer.');
  }
  steps.push(`x = ${num(p)} ÷ ${factor(k)} = ${num(x)}`);
  return { missing, value: x, steps };
}
