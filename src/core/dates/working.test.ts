import { describe, it, expect } from 'vitest';
import { parseDate } from './calendar';
import { countDays, parseHolidays, MAX_HOLIDAY_CHARS } from './working';

const d = (s: string) => parseDate(s, 'Date');

describe('counting weekdays and working days', () => {
  it('counts a span with the end left out, as "days between" does', () => {
    expect(countDays(d('2026-01-01'), d('2026-12-25'), { includeEnd: false })).toMatchObject({
      days: 358,
      weekendDays: 102,
      weekdays: 256,
      working: 256,
    });
  });

  it('counts the end date too when asked', () => {
    expect(countDays(d('2026-01-01'), d('2026-12-25'), { includeEnd: true })).toMatchObject({ days: 359, weekdays: 257 });
    expect(countDays(d('2026-12-07'), d('2026-12-07'), { includeEnd: true })).toMatchObject({ days: 1, working: 1 });
  });

  it('takes off holidays that land on a weekday in the span, once each', () => {
    const r = countDays(d('2026-12-01'), d('2026-12-31'), {
      includeEnd: true,
      // The 26th is a Saturday, so it costs nothing; the repeat and the January date are ignored.
      holidays: [d('2026-12-25'), d('2026-12-26'), d('2026-12-25'), d('2027-01-01')],
    });
    expect(r).toMatchObject({ days: 31, weekendDays: 8, weekdays: 23, working: 22 });
    expect(r.holidaysOff).toEqual([d('2026-12-25')]);
  });

  it('uses another weekend when given one', () => {
    expect(countDays(d('2026-12-01'), d('2026-12-31'), { includeEnd: true, weekend: [5, 6] })).toMatchObject({ weekendDays: 8, weekdays: 23 });
    expect(countDays(d('2026-12-01'), d('2026-12-31'), { includeEnd: true, weekend: [0] })).toMatchObject({ weekendDays: 4, weekdays: 27 });
  });

  it('counts a backwards span the same as forwards', () => {
    expect(countDays(d('2026-12-25'), d('2026-01-01'), { includeEnd: false }).weekdays).toBe(256);
  });

  it('counts a span of centuries without walking it day by day', () => {
    expect(countDays(d('0001-01-01'), d('9999-12-31'), { includeEnd: true }).days).toBe(3652059);
  });
});

describe('reading a pasted holiday list', () => {
  it('takes one date per line or comma, with an optional name after it', () => {
    const r = parseHolidays('2026-12-25 Christmas Day\n2026-12-26, 2027-01-01\n\n');
    expect(r.dates).toEqual([d('2026-12-25'), d('2026-12-26'), d('2027-01-01')]);
    expect(r.rejected).toEqual([]);
  });

  it('lists what it could not read instead of guessing', () => {
    expect(parseHolidays('25/12/2026\n2026-02-30\n2026-12-31').rejected).toEqual(['25/12/2026', '2026-02-30']);
  });

  it('refuses a list longer than the cap with a message', () => {
    expect(() => parseHolidays('x'.repeat(MAX_HOLIDAY_CHARS + 1))).toThrow('too long');
  });
});
