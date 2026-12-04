/**
 * log in any base: log_b(x) = ln x / ln b.
 *
 * Dividing two logarithms leaves float noise on answers that should be whole,
 * so log 1000 in base 10 would read 2.9999999999999996. When the result is
 * within a hair of a whole number k and b^k gives x back, k is returned as is.
 */
import { parseReal } from './power';

export interface LogResult {
  value: number;
  ln: number;
  log10: number;
  log2: number;
  /** True when x is a whole-number power of the base, so value is exact. */
  wholePower: boolean;
}

function logBase(x: number, b: number): number {
  if (b === 10) return Math.log10(x);
  if (b === 2) return Math.log2(x);
  if (b === Math.E) return Math.log(x);
  return Math.log(x) / Math.log(b);
}

export function logarithm(xText: string, baseText: string): LogResult {
  const x = parseReal(xText, 'the number').num;
  const b = parseReal(baseText, 'the base').num;
  if (!(x > 0)) throw new Error('The number must be greater than 0: logarithms of 0 and negative numbers are not real numbers.');
  if (!(b > 0)) throw new Error('The base must be greater than 0.');
  if (b === 1) throw new Error('The base cannot be 1: every power of 1 is 1, so no power of it reaches another number.');
  if (!Number.isFinite(x) || !Number.isFinite(b)) throw new Error('That number is too large for this calculator.');

  const raw = logBase(x, b);
  const k = Math.round(raw);
  const wholePower = Math.abs(raw - k) < 1e-9 && Math.abs(b ** k - x) <= 1e-12 * x;
  return { value: wholePower ? k : raw, ln: Math.log(x), log10: Math.log10(x), log2: Math.log2(x), wholePower };
}
