/**
 * Random whole numbers in a range, with or without repeats, from random.ts's
 * crypto source.
 *
 * randomBelow stops at 2^32, so a wider range is drawn as a high and a low
 * 32-bit half and the combination is rejected when it lands past the range.
 * That keeps every number equally likely all the way to 2^53, where JavaScript
 * numbers stop being exact.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';

export interface RandomNumberOptions {
  min: number;
  max: number;
  count: number;
  /** No number twice. */
  unique: boolean;
  sort?: 'none' | 'asc' | 'desc';
}

export const MAX_COUNT = 10_000;
const TWO_32 = 2 ** 32;

function uniformBelow(span: number, bytes: RandomBytes): number {
  if (span <= TWO_32) return randomBelow(span, bytes);
  const highs = Math.ceil(span / TWO_32);
  for (;;) {
    const v = randomBelow(highs, bytes) * TWO_32 + randomBelow(TWO_32, bytes);
    if (v < span) return v;
  }
}

export function randomIntegers(options: RandomNumberOptions, bytes: RandomBytes = cryptoBytes): number[] {
  const { min, max, count, unique } = options;
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) {
    throw new Error('The lowest and highest numbers must be whole numbers within ±9,007,199,254,740,991.');
  }
  if (max < min) throw new Error('The highest number is smaller than the lowest. Swap them round.');
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
    throw new Error(`Ask for from 1 to ${MAX_COUNT.toLocaleString('en')} numbers.`);
  }
  const span = max - min + 1;
  if (!Number.isSafeInteger(span)) throw new Error('That range is too wide. Keep it within 9,007,199,254,740,991 numbers.');
  if (unique && count > span) {
    throw new Error(`There are only ${span.toLocaleString('en')} different whole numbers from ${min} to ${max}. Ask for fewer, or allow repeats.`);
  }

  let out: number[];
  if (unique && count > span / 2) {
    // Most of the range is wanted, so a partial shuffle beats redrawing duplicates.
    // count is at most 10,000 here, so span is under 20,000.
    const pool = Array.from({ length: span }, (_, i) => min + i);
    for (let i = 0; i < count; i++) {
      const j = i + randomBelow(span - i, bytes);
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    out = pool.slice(0, count);
  } else if (unique) {
    const seen = new Set<number>();
    out = [];
    while (out.length < count) {
      const v = min + uniformBelow(span, bytes);
      if (seen.has(v)) continue;
      seen.add(v);
      out.push(v);
    }
  } else {
    out = Array.from({ length: count }, () => min + uniformBelow(span, bytes));
  }

  if (options.sort === 'asc') out.sort((a, b) => a - b);
  if (options.sort === 'desc') out.sort((a, b) => b - a);
  return out;
}
