/**
 * Powers and nth roots, exact where the answer is a whole number.
 *
 * A whole-number base to a whole-number exponent is worked on BigInt, so 2^100
 * comes back with all 31 digits rather than the 17 a float keeps. Past
 * MAX_EXACT_DIGITS the digits stop being readable, so the answer switches to
 * scientific notation worked out from logarithms, which is also how answers
 * beyond a float's range (about 1.8 × 10^308) are given.
 */

/** 10,000 digits fill a screen several times over and still take only milliseconds to build. */
export const MAX_EXACT_DIGITS = 10_000;

export interface PowerResult {
  /** The answer as it should be shown: every digit when exact, else 10 significant digits. */
  value: string;
  /** True when value holds every digit of the answer. */
  exact: boolean;
  /** Digits in the whole-number answer, or null when it is not one. */
  digits: number | null;
  /** The answer in scientific notation, or null for a small decimal. */
  scientific: string | null;
}

interface Real {
  num: number;
  /** The same value as a BigInt when it is a whole number, else null. */
  int: bigint | null;
}

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

export function parseReal(text: string, label: string): Real {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error(`Enter ${label}.`);
  if (cleaned.toLowerCase() === 'e') return { num: Math.E, int: null };
  const num = Number(cleaned);
  if (!NUMBER.test(cleaned) || Number.isNaN(num)) throw new Error(`"${text.trim()}" is not a number. Check ${label}.`);
  // A typed whole number keeps every digit, even past 2^53 where num has lost some.
  if (/^[+-]?\d+$/.test(cleaned)) return { num, int: BigInt(cleaned) };
  if (!Number.isFinite(num)) throw new Error(`${cleaned} is too large. Check ${label}.`);
  return { num, int: Number.isInteger(num) && Math.abs(num) <= Number.MAX_SAFE_INTEGER ? BigInt(num) : null };
}

/** log10 of a positive BigInt of any size, from its digit count and leading digits. */
export function log10Big(x: bigint): number {
  const s = x.toString();
  return s.length - 1 + Math.log10(Number(`${s[0]}.${s.slice(1, 17) || '0'}`));
}

/** "m × 10^e" with m rounded to 10 significant digits, from log10 of the magnitude. */
export function scientificFromLog(log10: number, negative: boolean): string {
  let exponent = Math.floor(log10);
  let mantissa = Number((10 ** (log10 - exponent)).toPrecision(10));
  if (mantissa >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  return `${negative ? '-' : ''}${mantissa} × 10^${exponent}`;
}

/** Scientific notation for a whole number given as digits, so its leading digits are exact. */
export function scientificFromDigits(digits: string): string {
  const negative = digits.startsWith('-');
  const d = negative ? digits.slice(1) : digits;
  return scientificFromLog(d.length - 1 + Math.log10(Number(`${d[0]}.${d.slice(1, 17) || '0'}`)), negative);
}

/** A float as people read it: 10 significant digits, or scientific notation when very large or small. */
export function formatReal(v: number): string {
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e15 || abs < 1e-6) return scientificFromLog(Math.log10(abs), v < 0);
  return String(Number(v.toPrecision(10)));
}

function rounded(value: string, scientific: string | null): PowerResult {
  return { value, exact: false, digits: null, scientific };
}

export function power(baseText: string, exponentText: string): PowerResult {
  const b = parseReal(baseText, 'the base');
  const e = parseReal(exponentText, 'the exponent');
  if (b.num === 0 && e.num < 0) throw new Error('0 to a negative power has no answer: it would mean dividing by 0.');

  if (b.int !== null && e.int !== null && e.int >= 0n) {
    const negative = b.int < 0n && e.int % 2n === 1n;
    const abs = b.int < 0n ? -b.int : b.int;
    if (e.int === 0n || abs === 1n) return exactResult(negative ? '-1' : '1');
    if (abs === 0n) return exactResult('0');
    const log = tooLarge(Number(e.int) * log10Big(abs));
    if (log < MAX_EXACT_DIGITS) return exactResult((b.int ** e.int).toString());
    return rounded(scientificFromLog(log, negative), scientificFromLog(log, negative));
  }

  if (b.num < 0 && !Number.isInteger(e.num)) {
    throw new Error('A negative base with a fractional exponent has no real number answer.');
  }
  const v = b.num ** e.num;
  if (Number.isFinite(v) && (v !== 0 || b.num === 0)) {
    const abs = Math.abs(v);
    return rounded(formatReal(v), abs >= 1e15 || (abs < 1e-6 && abs > 0) ? formatReal(v) : null);
  }
  // Out of a float's range: the answer is still known through its logarithm.
  const negative = b.num < 0 && Math.abs(e.num % 2) === 1;
  // A base typed with more than 308 digits is Infinity as a float, but its BigInt still has its size.
  const logBase = b.int !== null ? log10Big(b.int < 0n ? -b.int : b.int) : Math.log10(Math.abs(b.num));
  const sci = scientificFromLog(tooLarge(e.num * logBase), negative);
  return rounded(sci, sci);
}

function tooLarge(log10: number): number {
  if (!Number.isFinite(log10)) throw new Error('That answer is too large to write down, even in scientific notation.');
  return log10;
}

function exactResult(value: string): PowerResult {
  const digits = value.replace('-', '').length;
  return { value, exact: true, digits, scientific: digits > 6 ? scientificFromDigits(value) : null };
}

function rootName(n: bigint): string {
  if (n === 2n) return 'square root';
  if (n === 3n) return 'cube root';
  const tens = n % 100n;
  const suffix = tens >= 11n && tens <= 13n ? 'th' : ['th', 'st', 'nd', 'rd'][Number(n % 10n)] ?? 'th';
  return `${n}${suffix} root`;
}

export function nthRoot(xText: string, nText: string): PowerResult {
  const x = parseReal(xText, 'the number');
  const n = parseReal(nText, 'the root');
  if (n.int === null || n.int < 1n) throw new Error('The root must be a whole number of 1 or more, such as 2 for a square root or 3 for a cube root.');
  if (x.num < 0 && n.int % 2n === 0n) {
    throw new Error(`${xText.trim()} has no real ${rootName(n.int)}: an even root of a negative number is not a real number.`);
  }
  const negative = x.num < 0;
  const abs = Math.abs(x.num);

  if (x.int !== null && Number.isFinite(abs)) {
    const target = x.int < 0n ? -x.int : x.int;
    const guess = BigInt(Math.round(abs ** (1 / Number(n.int))));
    const digits = target.toString().length;
    for (const r of [guess - 1n, guess, guess + 1n]) {
      // r^n with far more digits than the target cannot equal it, and building it could exhaust memory.
      if (r >= 2n && Number(n.int) * Math.log10(Number(r)) > digits + 1) continue;
      if (r >= 0n && r ** n.int === target) return exactResult(`${negative && r !== 0n ? '-' : ''}${r}`);
    }
  }
  if (!Number.isFinite(abs)) {
    const sci = scientificFromLog(log10Big(x.int! < 0n ? -x.int! : x.int!) / Number(n.int), negative);
    return rounded(sci, sci);
  }
  const v = (negative ? -1 : 1) * abs ** (1 / Number(n.int));
  return rounded(formatReal(v), null);
}
