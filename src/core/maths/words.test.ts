import { describe, it, expect } from 'vitest';
import { numberToWords, chequeWords } from './words';

describe('numbers in English words', () => {
  it('writes small numbers', () => {
    expect(numberToWords('0')).toBe('zero');
    expect(numberToWords('7')).toBe('seven');
    expect(numberToWords('13')).toBe('thirteen');
    expect(numberToWords('40')).toBe('forty');
    expect(numberToWords('99')).toBe('ninety-nine');
  });
  it('writes hundreds and the short-scale groups', () => {
    expect(numberToWords('101')).toBe('one hundred one');
    expect(numberToWords('1,234')).toBe('one thousand two hundred thirty-four');
    expect(numberToWords('1000000')).toBe('one million');
    expect(numberToWords('2000005')).toBe('two million five');
    expect(numberToWords('1000000000000000000000')).toBe('one sextillion');
  });
  it('can add "and" after hundreds, the British way', () => {
    expect(numberToWords('101', { and: true })).toBe('one hundred and one');
    expect(numberToWords('1005', { and: true })).toBe('one thousand and five');
  });
  it('writes negatives and decimals digit by digit after the point', () => {
    expect(numberToWords('-15')).toBe('minus fifteen');
    expect(numberToWords('3.14')).toBe('three point one four');
    expect(numberToWords('0.05')).toBe('zero point zero five');
  });
  it('goes up to 10^66 − 1 and refuses beyond', () => {
    expect(numberToWords('1' + '0'.repeat(63))).toBe('one vigintillion');
    expect(() => numberToWords('1' + '0'.repeat(66))).toThrow(/too large/);
  });
  it('refuses what is not a number', () => {
    expect(() => numberToWords('12a')).toThrow(/not a number/);
    expect(() => numberToWords('')).toThrow(/Enter a number/);
  });
});

describe('cheque style', () => {
  it('writes whole units in words and cents as a fraction', () => {
    expect(chequeWords('123.45')).toBe('One hundred twenty-three and 45/100');
    expect(chequeWords('1,000')).toBe('One thousand and 00/100');
    expect(chequeWords('0.5')).toBe('Zero and 50/100');
  });
  it('rounds to the cent and refuses negatives', () => {
    expect(chequeWords('9.999')).toBe('Ten and 00/100');
    expect(() => chequeWords('-5')).toThrow(/negative/);
  });
});
