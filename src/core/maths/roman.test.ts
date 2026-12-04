import { describe, it, expect } from 'vitest';
import { toRoman, fromRoman, breakdown } from './roman';

describe('number to Roman numerals', () => {
  it('uses the subtractive pairs', () => {
    expect(toRoman(4)).toBe('IV');
    expect(toRoman(9)).toBe('IX');
    expect(toRoman(14)).toBe('XIV');
    expect(toRoman(40)).toBe('XL');
    expect(toRoman(90)).toBe('XC');
    expect(toRoman(400)).toBe('CD');
    expect(toRoman(1994)).toBe('MCMXCIV');
    expect(toRoman(2026)).toBe('MMXXVI');
    expect(toRoman(3999)).toBe('MMMCMXCIX');
  });
  it('refuses 0, fractions and numbers past 3999', () => {
    expect(() => toRoman(0)).toThrow(/1 to 3999/);
    expect(() => toRoman(4000)).toThrow(/1 to 3999/);
    expect(() => toRoman(2.5)).toThrow(/whole number/);
  });
});

describe('Roman numerals to a number', () => {
  it('reads standard numerals in any case', () => {
    expect(fromRoman('MCMXCIV')).toBe(1994);
    expect(fromRoman('mmxxvi')).toBe(2026);
    expect(fromRoman(' xiv ')).toBe(14);
  });
  it('round-trips every number from 1 to 3999', () => {
    for (let n = 1; n <= 3999; n++) expect(fromRoman(toRoman(n))).toBe(n);
  });
  it('refuses non-standard numerals and says what the standard form is', () => {
    expect(() => fromRoman('IIII')).toThrow('"IIII" is not a standard numeral. 4 is written IV.');
    expect(() => fromRoman('IC')).toThrow('"IC" is not a standard numeral. 99 is written XCIX.');
    expect(() => fromRoman('VX')).toThrow('"VX" is not a standard numeral. 5 is written V.');
    expect(() => fromRoman('MMMM')).toThrow('"MMMM" is not a standard numeral. 4000 is past 3999, the largest standard numeral.');
  });
  it('names a letter that is not a numeral', () => {
    expect(() => fromRoman('XIZ')).toThrow('"Z" is not a Roman numeral. Use I, V, X, L, C, D and M.');
    expect(() => fromRoman('')).toThrow(/Enter/);
  });
});

describe('breakdown', () => {
  it('lists each part of the numeral with its value', () => {
    expect(breakdown(1994)).toEqual([['M', 1000], ['CM', 900], ['XC', 90], ['IV', 4]]);
  });
});
