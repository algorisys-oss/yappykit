import { describe, it, expect } from 'vitest';
import { isoFormats, isoWeekDate, ordinalDate } from './iso-formats';

// 2023-11-14T22:13:20Z: the Unix time 1,700,000,000.
const T = 1_700_000_000_000;

describe('ISO 8601 and friends for one moment', () => {
  it('writes the UTC forms', () => {
    const f = isoFormats(T, 'UTC');
    expect(f.utcExtended).toBe('2023-11-14T22:13:20Z');
    expect(f.utcBasic).toBe('20231114T221320Z');
    expect(f.unixSeconds).toBe('1700000000');
    expect(f.unixMs).toBe('1700000000000');
    expect(f.http).toBe('Tue, 14 Nov 2023 22:13:20 GMT');
  });

  it('writes the forms with the zone’s own offset', () => {
    const f = isoFormats(T, 'Asia/Kolkata');
    expect(f.extended).toBe('2023-11-15T03:43:20+05:30');
    expect(f.basic).toBe('20231115T034320+0530');
    expect(f.rfc3339).toBe('2023-11-15T03:43:20+05:30');
    expect(f.rfc2822).toBe('Wed, 15 Nov 2023 03:43:20 +0530');
    expect(f.dateOnly).toBe('2023-11-15');
    expect(f.weekDate).toBe('2023-W46-3');
    expect(f.ordinal).toBe('2023-319');
  });

  it('keeps milliseconds when there are some', () => {
    expect(isoFormats(T + 5, 'UTC').utcExtended).toBe('2023-11-14T22:13:20.005Z');
  });

  it('handles negative offsets', () => {
    expect(isoFormats(T, 'America/New_York').rfc2822).toBe('Tue, 14 Nov 2023 17:13:20 -0500');
  });
});

describe('week dates and ordinal dates', () => {
  it('puts the first days of January in the previous year’s last week when the ISO rule says so', () => {
    expect(isoWeekDate(2021, 1, 1)).toBe('2020-W53-5'); // a Friday
    expect(isoWeekDate(2024, 12, 30)).toBe('2025-W01-1'); // a Monday
    expect(isoWeekDate(2026, 1, 1)).toBe('2026-W01-4'); // a Thursday
  });

  it('keeps years 0 to 99 as they are, not as 1900 to 1999', () => {
    // 1 January 50 was a Saturday; 1 January 1950 was a Sunday.
    expect(isoWeekDate(50, 1, 1)).toMatch(/^49-W\d\d-6$/);
    // Year 0 is a leap year in the ISO calendar; 1900 is not.
    expect(ordinalDate(0, 3, 1)).toMatch(/-061$/);
  });

  it('counts the day of the year, leap years included', () => {
    expect(ordinalDate(2024, 12, 31)).toBe('2024-366');
    expect(ordinalDate(2023, 1, 1)).toBe('2023-001');
  });
});
