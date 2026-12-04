import { describe, it, expect } from 'vitest';
import { wholeMonthsBetween, formatMonths } from './months-between';

describe('whole months between two dates', () => {
  it('counts a month only once its day comes round', () => {
    expect(wholeMonthsBetween('2026-12-04', '2029-12-04')).toBe(36);
    expect(wholeMonthsBetween('2026-12-04', '2029-12-03')).toBe(35);
    expect(wholeMonthsBetween('2026-12-04', '2027-01-04')).toBe(1);
    expect(wholeMonthsBetween('2026-12-04', '2026-12-31')).toBe(0);
  });

  it('treats the last day of a short month as a full month from the 31st', () => {
    expect(wholeMonthsBetween('2027-01-31', '2027-02-28')).toBe(1);
    expect(wholeMonthsBetween('2027-01-31', '2027-02-27')).toBe(0);
    expect(wholeMonthsBetween('2028-01-31', '2028-02-29')).toBe(1);
    expect(wholeMonthsBetween('2027-01-31', '2027-03-30')).toBe(1);
    expect(wholeMonthsBetween('2027-01-31', '2027-03-31')).toBe(2);
  });

  it('gives zero or less for a date that is not in the future', () => {
    expect(wholeMonthsBetween('2026-12-04', '2026-12-04')).toBe(0);
    expect(wholeMonthsBetween('2026-12-04', '2026-10-04')).toBeLessThan(0);
  });

  it('refuses text that is not a date', () => {
    expect(() => wholeMonthsBetween('2026-12-04', '')).toThrow(/date/i);
    expect(() => wholeMonthsBetween('2026-12-04', '2027-02-30')).toThrow(/date/i);
  });
});

describe('a count of months, in words', () => {
  it('splits into years and months', () => {
    expect(formatMonths(46)).toBe('3 years 10 months');
    expect(formatMonths(12)).toBe('1 year');
    expect(formatMonths(1)).toBe('1 month');
    expect(formatMonths(25)).toBe('2 years 1 month');
    expect(formatMonths(0)).toBe('0 months');
  });
});
