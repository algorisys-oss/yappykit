import { describe, it, expect } from 'vitest';
import { calculateFractions, convertFraction, formatDecimal, formatFraction, formatMixed, parseFraction } from './fraction';

const f = (n: number, d: number) => ({ n: BigInt(n), d: BigInt(d) });

describe('reading a fraction', () => {
  it('reads proper, improper, whole and negative fractions as typed', () => {
    expect(parseFraction('3/4').value).toEqual(f(3, 4));
    expect(parseFraction(' 6 / 8 ').value).toEqual(f(6, 8));
    expect(parseFraction('-3/4').value).toEqual(f(-3, 4));
    expect(parseFraction('5').value).toEqual(f(5, 1));
  });

  it('turns a mixed number into an improper fraction and says so', () => {
    const r = parseFraction('1 1/2');
    expect(r.value).toEqual(f(3, 2));
    expect(r.note).toBe('1 1/2 = 3/2');
    expect(parseFraction('-2 3/4').value).toEqual(f(-11, 4));
  });

  it('reads decimals exactly, including repeating ones in brackets', () => {
    expect(parseFraction('0.75')).toEqual({ value: f(75, 100), note: '0.75 = 75/100' });
    expect(parseFraction('-.5').value).toEqual(f(-5, 10));
    expect(parseFraction('0.(3)').value).toEqual(f(3, 9));
    expect(parseFraction('0.1(6)').value).toEqual(f(15, 90));
  });

  it('refuses a zero denominator and things that are not fractions', () => {
    expect(() => parseFraction('3/0')).toThrow('denominator');
    expect(() => parseFraction('three quarters')).toThrow('not a fraction');
    expect(() => parseFraction('')).toThrow('Enter a fraction');
  });
});

describe('showing a fraction', () => {
  it('writes fractions, mixed numbers and decimals', () => {
    expect(formatFraction(f(3, 2))).toBe('3/2');
    expect(formatFraction(f(4, 1))).toBe('4');
    expect(formatMixed(f(7, 4))).toBe('1 3/4');
    expect(formatMixed(f(-7, 4))).toBe('-1 3/4');
    expect(formatMixed(f(1, 4))).toBe('1/4');
    expect(formatDecimal(f(3, 8))).toBe('0.375');
    expect(formatDecimal(f(1, 3))).toBe('0.(3)');
    expect(formatDecimal(f(-1, 6))).toBe('-0.1(6)');
    expect(formatDecimal(f(22, 7))).toBe('3.(142857)');
  });

  it('rounds a decimal whose repeat is too long to show', () => {
    expect(formatDecimal(f(1, 97))).toBe('≈ 0.010309278351');
  });
});

describe('fraction arithmetic with the working', () => {
  it('adds over the lowest common denominator', () => {
    const r = calculateFractions('1/2', '+', '1/3');
    expect(formatFraction(r.result)).toBe('5/6');
    expect(r.steps).toEqual(['Common denominator: 6', '1/2 = 3/6 and 1/3 = 2/6', '3/6 + 2/6 = 5/6']);
  });

  it('simplifies the answer and shows by how much', () => {
    const r = calculateFractions('1/6', '+', '1/3');
    expect(formatFraction(r.result)).toBe('1/2');
    expect(r.steps.at(-1)).toBe('3/6 = 1/2 (divide top and bottom by 3)');
  });

  it('subtracts mixed numbers', () => {
    const r = calculateFractions('2 1/4', '-', '1 1/2');
    expect(formatFraction(r.result)).toBe('3/4');
    expect(r.steps[0]).toBe('2 1/4 = 9/4');
  });

  it('multiplies tops and bottoms', () => {
    const r = calculateFractions('2/3', '×', '3/4');
    expect(formatFraction(r.result)).toBe('1/2');
    expect(r.steps).toContain('2/3 × 3/4 = (2 × 3)/(3 × 4) = 6/12');
  });

  it('divides by multiplying by the flipped fraction', () => {
    const r = calculateFractions('1/2', '÷', '3/4');
    expect(formatFraction(r.result)).toBe('2/3');
    expect(r.steps[0]).toBe('1/2 ÷ 3/4 = 1/2 × 4/3');
  });

  it('refuses to divide by zero', () => {
    expect(() => calculateFractions('1/2', '÷', '0')).toThrow('Dividing by zero');
  });
});

describe('simplifying and converting one value', () => {
  it('simplifies a fraction', () => {
    const r = convertFraction('6/8');
    expect(formatFraction(r.result)).toBe('3/4');
    expect(r.steps).toEqual(['6/8 = 3/4 (divide top and bottom by 2)']);
  });

  it('turns a decimal into its simplest fraction', () => {
    const r = convertFraction('0.375');
    expect(formatFraction(r.result)).toBe('3/8');
    expect(r.steps).toEqual(['0.375 = 375/1000', '375/1000 = 3/8 (divide top and bottom by 125)']);
  });

  it('says when a fraction is already in its simplest form', () => {
    expect(convertFraction('3/4').steps).toEqual(['3/4 is already in its simplest form.']);
  });
});
