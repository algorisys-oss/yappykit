import { describe, it, expect } from 'vitest';
import { factorial, MAX_FACTORIAL } from './factorial';

describe('factorial', () => {
  it('gives the small ones', () => {
    expect(factorial('0').value).toBe('1');
    expect(factorial('1').value).toBe('1');
    expect(factorial('5').value).toBe('120');
  });
  it('is exact past where floating point gives up', () => {
    const r = factorial('25');
    expect(r.value).toBe('15511210043330985984000000');
    expect(r.digits).toBe(26);
    expect(r.trailingZeros).toBe(6);
    expect(r.scientific).toBe('1.551121004 × 10^25');
  });
  it('counts digits and trailing zeros of a large one', () => {
    const r = factorial('1000');
    expect(r.digits).toBe(2568);
    expect(r.trailingZeros).toBe(249);
    expect(r.value.startsWith('402387260077')).toBe(true);
  });
  it('reaches the cap and refuses past it in words', () => {
    expect(factorial(String(MAX_FACTORIAL)).digits).toBe(35660);
    expect(() => factorial(String(MAX_FACTORIAL + 1))).toThrow(/up to 10,000!/);
  });
  it('refuses negatives, decimals and words', () => {
    expect(() => factorial('-1')).toThrow(/0 or more/);
    expect(() => factorial('2.5')).toThrow(/whole number/);
    expect(() => factorial('ten')).toThrow(/whole number/);
    expect(() => factorial(' ')).toThrow('Enter a whole number.');
  });
});
