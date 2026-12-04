/**
 * Exact fraction arithmetic for the Fraction Calculator, with the working a
 * student would write down.
 *
 * Numerators and denominators are BigInts, so 1/3 + 1/7 stays exactly 10/21
 * and a long decimal such as 0.123456789123 converts without rounding. Values
 * keep the form they were typed in (6/8 stays 6/8) until a step simplifies
 * them, so the working can show where each number came from.
 */

export interface Fraction {
  n: bigint;
  /** Always greater than 0; the sign lives on n. */
  d: bigint;
}

export type FractionOp = '+' | '-' | '×' | '÷';

export interface FractionAnswer {
  /** In simplest form. */
  result: Fraction;
  steps: string[];
}

/** Long enough for any fraction a person types; short enough that nothing here can be slow. */
const MAX_CHARS = 60;
/** Repeating blocks longer than this are rounded rather than shown in brackets. */
const MAX_REPEAT_SEARCH = 60;
const ROUNDED_PLACES = 12;

const abs = (x: bigint) => (x < 0n ? -x : x);

function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

const lcm = (a: bigint, b: bigint) => (a / gcd(a, b)) * b;

function make(n: bigint, d: bigint): Fraction {
  if (d === 0n) throw new Error('A fraction cannot have 0 as its denominator (the bottom number).');
  return d < 0n ? { n: -n, d: -d } : { n, d };
}

function reduce(f: Fraction): Fraction {
  const g = gcd(f.n, f.d) || 1n;
  return { n: f.n / g, d: f.d / g };
}

export function formatFraction(f: Fraction): string {
  return f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`;
}

/** 7/4 as "1 3/4"; a proper fraction or a whole number is written as it is. */
export function formatMixed(f: Fraction): string {
  const whole = abs(f.n) / f.d;
  const rest = abs(f.n) % f.d;
  if (whole === 0n || rest === 0n) return formatFraction(f);
  return `${f.n < 0n ? '-' : ''}${whole} ${rest}/${f.d}`;
}

/** Exact where it can be: 0.375, or 0.(3) with the repeating digits in brackets; otherwise "≈" and 12 places. */
export function formatDecimal(f: Fraction): string {
  const sign = f.n < 0n ? '-' : '';
  const num = abs(f.n);
  const whole = num / f.d;
  let rem = num % f.d;
  if (rem === 0n) return `${sign}${whole}`;
  const digits: string[] = [];
  const seen = new Map<bigint, number>();
  while (rem !== 0n && digits.length < MAX_REPEAT_SEARCH) {
    const at = seen.get(rem);
    if (at !== undefined) {
      return `${sign}${whole}.${digits.slice(0, at).join('')}(${digits.slice(at).join('')})`;
    }
    seen.set(rem, digits.length);
    rem *= 10n;
    digits.push(String(rem / f.d));
    rem %= f.d;
  }
  if (rem === 0n) return `${sign}${whole}.${digits.join('')}`;
  const scale = 10n ** BigInt(ROUNDED_PLACES);
  const rounded = (num * scale * 2n + f.d) / (2n * f.d);
  const text = `${rounded / scale}.${String(rounded % scale).padStart(ROUNDED_PLACES, '0')}`.replace(/\.?0+$/, '');
  return `≈ ${sign}${text}`;
}

const show = (f: Fraction) => formatFraction(f);
/** A negative value in the middle of a sum reads better in brackets: 1/2 + (-1/3). */
const inline = (f: Fraction) => (f.n < 0n ? `(${show(f)})` : show(f));

export interface ParsedFraction {
  value: Fraction;
  /** How a mixed number or decimal became a fraction, e.g. "1 1/2 = 3/2". */
  note?: string;
}

export function parseFraction(text: string): ParsedFraction {
  const typed = text.trim().replace(/\s+/g, ' ');
  if (typed === '') throw new Error('Enter a fraction, such as 3/4, 1 1/2 or 0.75.');
  if (typed.length > MAX_CHARS) throw new Error(`That is too long to be a fraction. Keep each value under ${MAX_CHARS} characters.`);
  const notFraction = `"${typed}" is not a fraction. Type it as 3/4, 1 1/2, 5 or 0.75.`;

  let m = /^([+-]?)(\d+)$/.exec(typed);
  if (m) return { value: { n: BigInt(m[1] + m[2]!), d: 1n } };

  m = /^([+-]?)(\d+) ?\/ ?(\d+)$/.exec(typed);
  if (m) return { value: make(BigInt(m[1] + m[2]!), BigInt(m[3]!)) };

  m = /^([+-]?)(\d+) (\d+) ?\/ ?(\d+)$/.exec(typed);
  if (m) {
    const d = BigInt(m[4]!);
    const value = make((BigInt(m[2]!) * d + BigInt(m[3]!)) * (m[1] === '-' ? -1n : 1n), d);
    return { value, note: `${typed} = ${show(value)}` };
  }

  m = /^([+-]?)(\d*)\.(\d*)(?:\((\d+)\))?$/.exec(typed);
  if (m && (m[2] || m[3] || m[4])) {
    const [, sign, int = '', frac = '', repeat] = m;
    const sgn = sign === '-' ? -1n : 1n;
    let value: Fraction;
    if (repeat) {
      // x = I.P(R): shifting by the repeat's length and subtracting cancels the repeat.
      const n = BigInt(`0${int}${frac}${repeat}`) - BigInt(`0${int}${frac}`);
      value = { n: n * sgn, d: 10n ** BigInt(frac.length) * (10n ** BigInt(repeat.length) - 1n) };
    } else {
      value = { n: BigInt(`0${int}${frac}`) * sgn, d: 10n ** BigInt(frac.length) };
    }
    return { value, note: `${typed} = ${show(value)}` };
  }
  throw new Error(notFraction);
}

/** A step that simplifies, or nothing when the fraction already is as simple as it gets. */
function simplifyStep(f: Fraction, steps: string[]): Fraction {
  const r = reduce(f);
  const by = f.d / r.d;
  if (by !== 1n) steps.push(`${show(f)} = ${show(r)} (divide top and bottom by ${by})`);
  return r;
}

function multiplySteps(a: Fraction, b: Fraction, steps: string[]): Fraction {
  const product = { n: a.n * b.n, d: a.d * b.d };
  steps.push(`${show(a)} × ${inline(b)} = (${a.n} × ${b.n})/(${a.d} × ${b.d}) = ${show(product)}`);
  return simplifyStep(product, steps);
}

export function calculateFractions(left: string, op: FractionOp, right: string): FractionAnswer {
  const pa = parseFraction(left);
  const pb = parseFraction(right);
  const steps: string[] = [];
  if (pa.note) steps.push(pa.note);
  if (pb.note) steps.push(pb.note);
  const a = pa.value;
  const b = pb.value;

  if (op === '×') return { result: multiplySteps(a, b, steps), steps };

  if (op === '÷') {
    if (b.n === 0n) throw new Error('Dividing by zero has no answer.');
    const flipped = make(b.d, b.n);
    steps.push(`${show(a)} ÷ ${inline(b)} = ${show(a)} × ${inline(flipped)}`);
    return { result: multiplySteps(a, flipped, steps), steps };
  }

  const d = lcm(a.d, b.d);
  const an = a.n * (d / a.d);
  const bn = b.n * (d / b.d);
  const sa = { n: an, d };
  const sb = { n: bn, d };
  if (a.d !== b.d) {
    steps.push(`Common denominator: ${d}`);
    const changed = [a.d !== d && `${show(a)} = ${show(sa)}`, b.d !== d && `${show(b)} = ${show(sb)}`].filter(Boolean);
    steps.push(changed.join(' and '));
  }
  const total = { n: op === '+' ? an + bn : an - bn, d };
  steps.push(`${show(sa)} ${op} ${inline(sb)} = ${show(total)}`);
  return { result: simplifyStep(total, steps), steps };
}

/** One value (fraction, mixed number or decimal) in its simplest form. */
export function convertFraction(text: string): FractionAnswer {
  const p = parseFraction(text);
  const steps: string[] = [];
  if (p.note) steps.push(p.note);
  const result = simplifyStep(p.value, steps);
  if (steps.length === 0) steps.push(`${show(result)} is already in its simplest form.`);
  return { result, steps };
}
