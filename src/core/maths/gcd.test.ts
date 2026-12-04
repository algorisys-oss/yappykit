import { describe, it, expect } from 'vitest';
import { gcd, lcm, gcdLcm, euclidSteps } from './gcd';

describe('gcd and lcm', () => {
  it('works on two numbers', () => {
    expect(gcd(48n, 18n)).toBe(6n);
    expect(lcm(4n, 6n)).toBe(12n);
  });
  it('ignores signs and treats 0 the usual way', () => {
    expect(gcd(-48n, 18n)).toBe(6n);
    expect(gcd(0n, 5n)).toBe(5n);
    expect(lcm(0n, 5n)).toBe(0n);
    expect(lcm(-4n, 6n)).toBe(12n);
  });
  it('folds over a whole list, exactly', () => {
    const r = gcdLcm('12, 18, 30');
    expect(r.gcd).toBe(6n);
    expect(r.lcm).toBe(180n);
    expect(r.coprime).toBe(false);
    expect(gcdLcm('8 9').coprime).toBe(true);
    expect(gcdLcm(Array.from({ length: 30 }, (_, i) => i + 1).join(' ')).lcm).toBe(2329089562800n);
  });
  it('needs two numbers and refuses an all-zero list', () => {
    expect(() => gcdLcm('12')).toThrow('Enter at least two whole numbers.');
    expect(() => gcdLcm('0 0')).toThrow(/every number is 0/);
  });
});

describe('Euclid working', () => {
  it('lists each division until the remainder is 0', () => {
    expect(euclidSteps(48n, 18n)).toEqual([
      { a: 48n, b: 18n, quotient: 2n, remainder: 12n },
      { a: 18n, b: 12n, quotient: 1n, remainder: 6n },
      { a: 12n, b: 6n, quotient: 2n, remainder: 0n },
    ]);
  });
  it('puts the larger number first and drops signs', () => {
    expect(euclidSteps(-18n, 48n)[0]).toEqual({ a: 48n, b: 18n, quotient: 2n, remainder: 12n });
    expect(euclidSteps(5n, 0n)).toEqual([]);
  });
});
