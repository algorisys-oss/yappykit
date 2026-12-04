import { describe, it, expect } from 'vitest';
import {
  addMonths,
  age,
  calendarDiff,
  civilFromLocal,
  daysBetween,
  formatDate,
  fromDayNumber,
  dayNumber,
  longDate,
  parseDate,
  shiftDate,
  spanText,
} from './calendar';

const d = (s: string) => parseDate(s, 'Date');

describe('reading a date', () => {
  it('reads YYYY-MM-DD and writes it back', () => {
    expect(d('2026-12-04')).toEqual({ year: 2026, month: 12, day: 4 });
    expect(formatDate(d('0099-01-05'))).toBe('0099-01-05');
  });

  it('refuses days a month does not have, naming the field', () => {
    expect(() => d('2026-02-29')).toThrow('February 2026 has 28 days');
    expect(() => parseDate('', 'Start date')).toThrow('Pick a Start date.');
    expect(() => d('4/12/2026')).toThrow('YYYY-MM-DD');
  });

  it('reads the local calendar day of a Date', () => {
    expect(civilFromLocal(new Date(2026, 0, 31, 23, 59))).toEqual({ year: 2026, month: 1, day: 31 });
  });

  it('writes a long form with the weekday', () => {
    expect(longDate(d('2026-12-04'))).toBe('Friday, 4 December 2026');
    expect(longDate(d('0099-01-05'))).toContain('99');
  });
});

describe('day numbers', () => {
  it('round-trips, including years below 100 that Date.UTC would move', () => {
    for (const s of ['1970-01-01', '2000-02-29', '0050-06-15', '9999-12-31']) {
      expect(formatDate(fromDayNumber(dayNumber(d(s))))).toBe(s);
    }
    expect(dayNumber(d('1970-01-02'))).toBe(1);
  });

  it('counts days between, signed', () => {
    expect(daysBetween(d('2026-01-01'), d('2026-12-25'))).toBe(358);
    expect(daysBetween(d('2026-12-25'), d('2026-01-01'))).toBe(-358);
    // A leap day sits in this span, and no daylight saving hour can shift it.
    expect(daysBetween(d('2024-02-28'), d('2024-03-01'))).toBe(2);
  });
});

describe('adding months', () => {
  it('pins to the last day when the month is shorter, and says so', () => {
    expect(addMonths(d('2026-01-31'), 1)).toEqual({ date: d('2026-02-28'), clamped: true });
    expect(addMonths(d('2024-01-31'), 1)).toEqual({ date: d('2024-02-29'), clamped: true });
    expect(addMonths(d('2026-03-31'), -1)).toEqual({ date: d('2026-02-28'), clamped: true });
    expect(addMonths(d('2026-01-15'), 13)).toEqual({ date: d('2027-02-15'), clamped: false });
  });

  it('shifts by years, months, weeks and days, months first', () => {
    expect(shiftDate(d('2026-12-04'), { days: 30 }).date).toEqual(d('2027-01-03'));
    expect(shiftDate(d('2026-12-04'), { weeks: -2 }).date).toEqual(d('2026-11-20'));
    expect(shiftDate(d('2024-02-29'), { years: 1 })).toEqual({ date: d('2025-02-28'), clamped: true });
    // Jan 31 + 1 month = Feb 28, then + 1 day = Mar 1: months go first.
    expect(shiftDate(d('2026-01-31'), { months: 1, days: 1 }).date).toEqual(d('2026-03-01'));
  });
});

describe('calendar difference', () => {
  it('counts whole years, months and days', () => {
    expect(calendarDiff(d('2026-01-01'), d('2026-12-25'))).toEqual({ years: 0, months: 11, days: 24, negative: false });
    expect(calendarDiff(d('2000-05-20'), d('2026-12-04'))).toEqual({ years: 26, months: 6, days: 14, negative: false });
  });

  it('agrees with addMonths at month ends, so adding the difference back lands on the end date', () => {
    expect(calendarDiff(d('2026-01-31'), d('2026-02-28'))).toEqual({ years: 0, months: 1, days: 0, negative: false });
    expect(calendarDiff(d('2026-01-31'), d('2026-03-01'))).toEqual({ years: 0, months: 1, days: 1, negative: false });
  });

  it('marks a backwards span instead of returning negative parts', () => {
    expect(calendarDiff(d('2026-12-25'), d('2026-01-01'))).toEqual({ years: 0, months: 11, days: 24, negative: true });
  });
});

describe('age', () => {
  it('gives years, months, days and the next birthday', () => {
    const a = age(d('1990-07-15'), d('2026-12-04'));
    expect(a).toMatchObject({ years: 36, months: 4, days: 19, turning: 37, daysToNext: 223 });
    expect(a.nextBirthday).toEqual(d('2027-07-15'));
    expect(a.totalDays).toBe(13291);
  });

  it('knows when today is the birthday', () => {
    expect(age(d('2000-12-04'), d('2026-12-04'))).toMatchObject({ years: 26, months: 0, days: 0, daysToNext: 0, turning: 26 });
  });

  it('keeps a 29 February birthday on 28 February in common years', () => {
    expect(age(d('2000-02-29'), d('2026-02-28'))).toMatchObject({ years: 26, daysToNext: 0 });
    expect(age(d('2000-02-29'), d('2027-01-01')).nextBirthday).toEqual(d('2027-02-28'));
    expect(age(d('2000-02-29'), d('2027-03-01')).nextBirthday).toEqual(d('2028-02-29'));
  });

  it('refuses a birth date after the date counted to', () => {
    expect(() => age(d('2027-01-01'), d('2026-12-04'))).toThrow('after');
  });
});

describe('a span in words', () => {
  it('names only the parts that are not zero', () => {
    expect(spanText({ years: 0, months: 11, days: 24 })).toBe('11 months and 24 days');
    expect(spanText({ years: 1, months: 0, days: 1 })).toBe('1 year and 1 day');
    expect(spanText({ years: 2, months: 1, days: 3 })).toBe('2 years, 1 month and 3 days');
    expect(spanText({ years: 0, months: 0, days: 0 })).toBe('0 days');
  });
});
