import { describe, it, expect } from 'vitest';
import { parseNumber, parseOptional, formatNumber } from './number';

describe('reading a number someone typed', () => {
  it('accepts thousands separators, spaces, underscores and a leading plus', () => {
    expect(parseNumber('10,000', 'Amount')).toBe(10000);
    expect(parseNumber(' 1 234.5 ', 'Amount')).toBe(1234.5);
    expect(parseNumber('1_000_000', 'Amount')).toBe(1_000_000);
    expect(parseNumber('+7', 'Amount')).toBe(7);
    expect(parseNumber('-3.25', 'Amount')).toBe(-3.25);
    expect(parseNumber('.5', 'Amount')).toBe(0.5);
    expect(parseNumber('1e3', 'Amount')).toBe(1000);
  });

  it('says which field is wrong, in words', () => {
    expect(() => parseNumber('', 'Interest rate')).toThrow('Enter a number for Interest rate.');
    expect(() => parseNumber('12abc', 'Interest rate')).toThrow('"12abc" is not a number. Check Interest rate.');
    expect(() => parseNumber('1.2.3', 'Years')).toThrow(/not a number/);
  });

  it('checks the range it is given', () => {
    expect(() => parseNumber('-1', 'Years', { min: 0 })).toThrow('Years must be at least 0.');
    expect(() => parseNumber('101', 'Rate', { max: 100 })).toThrow('Rate must be at most 100.');
    expect(() => parseNumber('2.5', 'People', { integer: true })).toThrow('People must be a whole number.');
    expect(parseNumber('0', 'Years', { min: 0 })).toBe(0);
  });

  it('treats a blank optional field as its default', () => {
    expect(parseOptional('', 'Extra', 0)).toBe(0);
    expect(parseOptional('  ', 'Extra', 5)).toBe(5);
    expect(parseOptional('12', 'Extra', 0)).toBe(12);
  });
});

describe('showing a number', () => {
  it('groups thousands and trims to the digits asked for', () => {
    expect(formatNumber(1234567.891)).toBe('1,234,567.89');
    expect(formatNumber(2, 4)).toBe('2');
    expect(formatNumber(0.1 + 0.2, 10)).toBe('0.3');
  });
});
