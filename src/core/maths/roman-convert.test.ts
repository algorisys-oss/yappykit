import { describe, it, expect } from 'vitest';
import { convertRoman } from './roman-convert';

describe('converting whichever way was typed', () => {
  it('turns a number into a numeral with its parts', () => {
    expect(convertRoman('1994')).toEqual({
      direction: 'to-roman',
      number: 1994,
      roman: 'MCMXCIV',
      parts: [['M', 1000], ['CM', 900], ['XC', 90], ['IV', 4]],
    });
    expect(convertRoman('2,024').roman).toBe('MMXXIV');
  });

  it('turns a numeral into a number, in any case', () => {
    const r = convertRoman(' xiv ');
    expect(r.direction).toBe('from-roman');
    expect(r.number).toBe(14);
    expect(r.roman).toBe('XIV');
  });

  it('passes on the core messages for things out of range or non-standard', () => {
    expect(() => convertRoman('4000')).toThrow('1 to 3999');
    expect(() => convertRoman('IIII')).toThrow('4 is written IV');
    expect(() => convertRoman('2.5')).toThrow('whole numbers');
  });
});
