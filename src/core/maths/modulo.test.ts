import { describe, it, expect } from 'vitest';
import { modulo, parseBigInt } from './modulo';

describe('reading a whole number', () => {
  it('accepts separators and signs, of any size', () => {
    expect(parseBigInt('1,000', 'Number')).toBe(1000n);
    expect(parseBigInt(' -42 ', 'Number')).toBe(-42n);
    expect(parseBigInt('123456789012345678901234567890', 'Number')).toBe(123456789012345678901234567890n);
  });
  it('refuses decimals and words with the field name', () => {
    expect(() => parseBigInt('2.5', 'Divisor')).toThrow('Divisor must be a whole number.');
    expect(() => parseBigInt('', 'Divisor')).toThrow('Enter a whole number for Divisor.');
    expect(() => parseBigInt('abc', 'Divisor')).toThrow(/not a whole number/);
  });
});

describe('modulo', () => {
  it('agrees across conventions when both numbers are positive', () => {
    const r = modulo(17n, 5n);
    expect(r.truncated).toEqual({ quotient: 3n, remainder: 2n });
    expect(r.floored).toEqual({ quotient: 3n, remainder: 2n });
    expect(r.euclidean).toEqual({ quotient: 3n, remainder: 2n });
  });

  it('splits on a negative dividend: C and JavaScript keep its sign, Python takes the divisor’s', () => {
    const r = modulo(-7n, 3n);
    expect(r.truncated).toEqual({ quotient: -2n, remainder: -1n });
    expect(r.floored).toEqual({ quotient: -3n, remainder: 2n });
    expect(r.euclidean).toEqual({ quotient: -3n, remainder: 2n });
  });

  it('splits on a negative divisor too, where Euclidean stays non-negative', () => {
    const r = modulo(7n, -3n);
    expect(r.truncated).toEqual({ quotient: -2n, remainder: 1n });
    expect(r.floored).toEqual({ quotient: -3n, remainder: -2n });
    expect(r.euclidean).toEqual({ quotient: -2n, remainder: 1n });
    const both = modulo(-7n, -3n);
    expect(both.truncated).toEqual({ quotient: 2n, remainder: -1n });
    expect(both.floored).toEqual({ quotient: 2n, remainder: -1n });
    expect(both.euclidean).toEqual({ quotient: 3n, remainder: 2n });
  });

  it('keeps a = n × q + r true in every convention', () => {
    for (const [a, n] of [[-7n, 3n], [7n, -3n], [-7n, -3n], [0n, 5n], [10n ** 30n + 7n, 97n]] as const) {
      const r = modulo(a, n);
      for (const c of [r.truncated, r.floored, r.euclidean]) expect(n * c.quotient + c.remainder).toBe(a);
    }
  });

  it('refuses division by zero in words', () => {
    expect(() => modulo(5n, 0n)).toThrow('The divisor cannot be 0: nothing divides by zero.');
  });
});
