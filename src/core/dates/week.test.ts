import { describe, it, expect } from 'vitest';
import { formatDate, parseDate } from './calendar';
import { isoWeekDate } from './iso-formats';
import { dayOfYear, isoWeek, parseIsoWeek, weekDates, weeksInYear } from './week';

const d = (s: string) => parseDate(s, 'Date');

describe('ISO week of a date', () => {
  it('numbers the week and the weekday, Monday first', () => {
    expect(isoWeek(d('2026-12-04'))).toEqual({ weekYear: 2026, week: 49, weekday: 5 });
  });

  it('puts early January into the previous year when that is where its Thursday is', () => {
    expect(isoWeek(d('2027-01-01'))).toEqual({ weekYear: 2026, week: 53, weekday: 5 });
    expect(isoWeek(d('2025-12-29'))).toEqual({ weekYear: 2026, week: 1, weekday: 1 });
  });

  it('is right for years below 100, which Date.UTC would move to the 1900s', () => {
    expect(isoWeek(d('0050-06-15'))).toEqual({ weekYear: 50, week: 24, weekday: 3 });
    expect(isoWeek(d('0001-01-01'))).toEqual({ weekYear: 1, week: 1, weekday: 1 });
  });

  it('agrees with the ISO 8601 formatter on the year ends where weeks cross over', () => {
    for (let y = 1990; y <= 2030; y++)
      for (const [m, dd] of [[1, 1], [1, 3], [6, 30], [12, 28], [12, 31]] as const) {
        const w = isoWeek({ year: y, month: m, day: dd });
        expect(`${w.weekYear}-W${String(w.week).padStart(2, '0')}-${w.weekday}`).toBe(isoWeekDate(y, m, dd));
      }
  });

  it('knows which years have 53 weeks', () => {
    expect(weeksInYear(2026)).toBe(53);
    expect(weeksInYear(2025)).toBe(52);
    expect(weeksInYear(2020)).toBe(53);
  });

  it('gives the day of the year', () => {
    expect(dayOfYear(d('2026-12-04'))).toBe(338);
    expect(dayOfYear(d('2024-12-31'))).toBe(366);
  });
});

describe('dates of a week', () => {
  it('runs Monday to Sunday', () => {
    const days = weekDates(2026, 1).map(formatDate);
    expect(days[0]).toBe('2025-12-29');
    expect(days[6]).toBe('2026-01-04');
    expect(days).toHaveLength(7);
  });

  it('refuses a week the year does not have', () => {
    expect(() => weekDates(2025, 53)).toThrow('2025 has 52 ISO weeks');
    expect(() => weekDates(2026, 0)).toThrow('Weeks run from 1');
  });

  it('reads the forms people type a week in', () => {
    expect(parseIsoWeek('2026-W49')).toEqual({ weekYear: 2026, week: 49 });
    expect(parseIsoWeek('2026W05')).toEqual({ weekYear: 2026, week: 5 });
    expect(parseIsoWeek(' 2026-w7-3 ')).toEqual({ weekYear: 2026, week: 7 });
    expect(() => parseIsoWeek('week 7')).toThrow('2026-W49');
  });
});
