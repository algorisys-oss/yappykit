import { describe, it, expect } from 'vitest';
import { power, nthRoot, MAX_EXACT_DIGITS } from './power';

describe('power', () => {
  it('is exact for whole numbers, however many digits', () => {
    const r = power('2', '100');
    expect(r.value).toBe('1267650600228229401496703205376');
    expect(r.exact).toBe(true);
    expect(r.digits).toBe(31);
    expect(r.scientific).toBe('1.2676506 × 10^30');
  });
  it('keeps the sign of a negative base with an odd exponent', () => {
    expect(power('-3', '3').value).toBe('-27');
    expect(power('-3', '4').value).toBe('81');
  });
  it('handles zero exponents and zero bases', () => {
    expect(power('7', '0').value).toBe('1');
    expect(power('0', '5').value).toBe('0');
    expect(() => power('0', '-1')).toThrow(/0 to a negative power/);
  });
  it('gives decimals for negative and fractional exponents', () => {
    expect(power('2', '-3').value).toBe('0.125');
    expect(power('9', '0.5').value).toBe('3');
    expect(power('1.5', '3').value).toBe('3.375');
    expect(power('2', '-3').exact).toBe(false);
  });
  it('refuses a negative base with a fractional exponent', () => {
    expect(() => power('-8', '0.5')).toThrow(/no real number/);
  });
  it('switches to scientific notation past the exact limit and past the float range', () => {
    const big = power('10', String(MAX_EXACT_DIGITS + 5));
    expect(big.exact).toBe(false);
    expect(big.value).toBe(`1 × 10^${MAX_EXACT_DIGITS + 5}`);
    expect(power('1.5', '2000').value).toMatch(/^1\.52\d* × 10\^352$/);
    expect(power('2', '-2000').value).toMatch(/^8\.70980981\d* × 10\^-603$/);
  });
  it('handles bases too long for a float and answers too large for any notation', () => {
    expect(power('1' + '0'.repeat(400), '-1').value).toBe('1 × 10^-400');
    expect(() => power('2', '1' + '0'.repeat(400))).toThrow(/too large to write down/);
  });
  it('refuses text that is not a number', () => {
    expect(() => power('two', '3')).toThrow('"two" is not a number. Check the base.');
    expect(() => power('2', '')).toThrow('Enter the exponent.');
  });
});

describe('nth root', () => {
  it('finds exact whole-number roots', () => {
    expect(nthRoot('1000000', '3')).toMatchObject({ value: '100', exact: true });
    expect(nthRoot('12345678987654321', '2')).toMatchObject({ value: '111111111', exact: true });
  });
  it('takes odd roots of negative numbers', () => {
    expect(nthRoot('-27', '3')).toMatchObject({ value: '-3', exact: true });
  });
  it('rounds roots that are not whole', () => {
    expect(nthRoot('2', '2')).toMatchObject({ value: '1.414213562', exact: false });
    expect(nthRoot('0.001', '3').value).toBe('0.1');
  });
  it('does not build huge powers to test a root of an enormous degree', () => {
    expect(nthRoot('1024', '1000000000000')).toMatchObject({ value: '1', exact: false });
  });
  it('refuses even roots of negative numbers and a root that is not a whole number of 1 or more', () => {
    expect(() => nthRoot('-16', '4')).toThrow(/no real 4th root/);
    expect(() => nthRoot('16', '0')).toThrow(/whole number of 1 or more/);
    expect(() => nthRoot('16', '2.5')).toThrow(/whole number of 1 or more/);
  });
});
