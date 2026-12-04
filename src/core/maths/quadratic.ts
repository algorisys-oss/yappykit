/**
 * Solving ax² + bx + c = 0: decimal roots, the vertex, and, when a, b and c
 * are whole numbers, the exact roots as surds and the factored form.
 *
 * The decimal roots use the cancellation-free form x₁ = q / a, x₂ = c / q with
 * q = −(b + sign(b)·√D) / 2. The schoolbook (−b ± √D) / 2a subtracts two
 * nearly equal numbers when b² ≫ 4ac and loses the small root entirely.
 *
 * A negative a is factored out first (−x² + 4 is solved as x² − 4), so the
 * roots come in the same order whichever sign the equation was typed with.
 */

export type QuadraticKind = 'two-real' | 'one-real' | 'complex' | 'linear';

export interface QuadraticResult {
  kind: QuadraticKind;
  /** b² − 4ac; null for a line. */
  discriminant: number | null;
  /** Real roots; empty when they are complex. */
  roots: number[];
  vertex: { x: number; y: number } | null;
  /** The roots re ± im·i, when the discriminant is negative. */
  complex: { re: number; im: number } | null;
  /** Exact roots ("x = 1 ± √2"); null unless a, b and c are whole numbers. */
  exact: string | null;
  /** "(x − 3)(x − 2)"; null unless the roots are rational. */
  factored: string | null;
}

interface Fraction {
  p: number;
  q: number;
}

const MINUS = '−';
const signed = (n: number) => (n < 0 ? `${MINUS}${-n}` : `${n}`);
const noNegZero = (n: number) => (n === 0 ? 0 : n);

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function fraction(p: number, q: number): Fraction {
  const g = gcd(p, q) * Math.sign(q);
  return { p: noNegZero(p / g), q: q / g };
}

const showFraction = ({ p, q }: Fraction) => (q === 1 ? signed(p) : `${signed(p)}/${q}`);

/** n = s² · r with r square-free. */
function splitSquare(n: number): { s: number; r: number } {
  let s = 1;
  let r = 1;
  let m = n;
  for (let i = 2; i * i * i <= m; i++) {
    while (m % (i * i) === 0) {
      s *= i;
      m /= i * i;
    }
    if (m % i === 0) {
      r *= i;
      m /= i;
    }
  }
  // What is left has no factor at or below its cube root, so it is 1, a prime, p·q or p².
  const root = Math.round(Math.sqrt(m));
  if (root * root === m) s *= root;
  else r *= m;
  return { s, r };
}

/** The linear factor whose root is p/q: (qx − p), or a bare x for the root 0. */
function factor({ p, q }: Fraction): string {
  if (p === 0) return 'x';
  return `(${q === 1 ? '' : q}x ${p > 0 ? MINUS : '+'} ${Math.abs(p)})`;
}

const leading = (k: number) => (k === 1 ? '' : k === -1 ? MINUS : signed(k));

/** (−b ± s√r·[i]) / 2a reduced by the common factor, for an irrational or complex pair. */
function surdForm(b: number, a: number, s: number, r: number, imaginary: boolean): string {
  const g = gcd(gcd(b, s), 2 * a);
  const p = -b / g;
  const k = s / g;
  const d = (2 * a) / g;
  const coeff = k === 1 ? '' : `${k}`;
  const surd = imaginary ? (r === 1 ? `${coeff}i` : `${coeff}i√${r}`) : `${coeff}√${r}`;
  if (p === 0) return d === 1 ? `x = ±${surd}` : `x = ±${surd} / ${d}`;
  const body = `${signed(p)} ± ${surd}`;
  return d === 1 ? `x = ${body}` : `x = (${body}) / ${d}`;
}

function solveLinear(b: number, c: number, whole: boolean): QuadraticResult {
  if (b === 0) {
    if (c === 0) throw new Error('With a, b and c all 0 the equation reads 0 = 0: every x is a solution.');
    throw new Error(`With a and b both 0 the equation reads ${signed(c)} = 0, which has no solution.`);
  }
  return {
    kind: 'linear',
    discriminant: null,
    roots: [noNegZero(-c / b)],
    vertex: null,
    complex: null,
    exact: whole ? `x = ${showFraction(fraction(-c, b))}` : null,
    factored: null,
  };
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticResult {
  const whole = [a, b, c].every(Number.isSafeInteger);
  if (a === 0) return solveLinear(b, c, whole);

  const [A, B, C] = a < 0 ? [-a, -b, -c] : [a, b, c];
  const bigD = whole ? BigInt(B) ** 2n - 4n * BigInt(A) * BigInt(C) : null;
  const exactD = bigD !== null && Number.isSafeInteger(Number(bigD)) ? Number(bigD) : null;
  const D = exactD ?? b * b - 4 * a * c;
  const base = {
    discriminant: D,
    vertex: { x: noNegZero(-b / (2 * a)), y: noNegZero(c - (b * b) / (4 * a)) },
  };

  if (D < 0) {
    const re = noNegZero(-B / (2 * A));
    const im = Math.sqrt(-D) / (2 * A);
    const split = exactD === null ? null : splitSquare(-exactD);
    return {
      ...base,
      kind: 'complex',
      roots: [],
      complex: { re, im },
      exact: split ? surdForm(B, A, split.s, split.r, true) : null,
      factored: null,
    };
  }

  if (D === 0) {
    const root = fraction(-B, 2 * A);
    const k = a / (root.q * root.q);
    return {
      ...base,
      kind: 'one-real',
      roots: [noNegZero(-B / (2 * A))],
      complex: null,
      exact: whole ? `x = ${showFraction(root)}` : null,
      factored: whole ? `${leading(k)}${root.p === 0 ? 'x²' : `${factor(root)}²`}` : null,
    };
  }

  const sign = B > 0 ? 1 : -1;
  const split = exactD === null ? null : splitSquare(exactD);

  if (split && split.r === 1) {
    const plus = fraction(-B + split.s, 2 * A);
    const minus = fraction(-B - split.s, 2 * A);
    const ordered = sign < 0 ? [plus, minus] : [minus, plus];
    const factors = [...ordered].sort((x, y) => (y.p === 0 ? Infinity : y.q) - (x.p === 0 ? Infinity : x.q));
    const k = a / (plus.q * minus.q);
    return {
      ...base,
      kind: 'two-real',
      roots: ordered.map((f) => f.p / f.q),
      complex: null,
      exact: ordered.map((f) => `x = ${showFraction(f)}`).join(' or '),
      factored: leading(k) + factors.map(factor).join(''),
    };
  }

  const q = -(B + sign * Math.sqrt(D)) / 2;
  return {
    ...base,
    kind: 'two-real',
    roots: [q / A, C / q],
    complex: null,
    exact: split ? surdForm(B, A, split.s, split.r, false) : null,
    factored: null,
  };
}
