import { describe, it, expect } from 'vitest';
import { logarithm } from './logarithm';

describe('logarithm', () => {
  it('lands on whole answers exactly when the number is a power of the base', () => {
    expect(logarithm('1000', '10').value).toBe(3);
    expect(logarithm('8', '2').value).toBe(3);
    expect(logarithm('243', '3').value).toBe(5);
    expect(logarithm('0.001', '10').value).toBe(-3);
    expect(logarithm('1', '7').value).toBe(0);
  });
  it('works in any base, including fractional ones', () => {
    expect(logarithm('50', '10').value).toBeCloseTo(1.698970004, 9);
    expect(logarithm('8', '0.5').value).toBe(-3);
    expect(logarithm('10', '1.5').value).toBeCloseTo(5.678873587, 9);
  });
  it('reads e as the base of the natural logarithm', () => {
    expect(logarithm('10', 'e').value).toBeCloseTo(2.302585093, 9);
    expect(logarithm('e', 'e').value).toBe(1);
  });
  it('gives ln, log10 and log2 of the number too', () => {
    const r = logarithm('1024', '10');
    expect(r.log2).toBe(10);
    expect(r.ln).toBeCloseTo(6.931471806, 9);
    expect(r.log10).toBeCloseTo(3.010299957, 9);
  });
  it('refuses a number of 0 or less and a base of 1 or 0 or less', () => {
    expect(() => logarithm('0', '10')).toThrow(/greater than 0/);
    expect(() => logarithm('-5', '10')).toThrow(/greater than 0/);
    expect(() => logarithm('5', '1')).toThrow(/base cannot be 1/);
    expect(() => logarithm('5', '-2')).toThrow(/base must be greater than 0/);
    expect(() => logarithm('x', '10')).toThrow('"x" is not a number. Check the number.');
  });
});
