import { describe, it, expect } from 'vitest';
import { readTimestamp, isoInZone, relativeTime, unixSeconds } from './timestamp';

describe('reading a Unix timestamp', () => {
  it('guesses seconds or milliseconds from the size, and says which', () => {
    expect(readTimestamp('1700000000', 'auto', 'UTC')).toEqual({ ms: 1_700_000_000_000, read: 's' });
    expect(readTimestamp('1700000000123', 'auto', 'UTC')).toEqual({ ms: 1_700_000_000_123, read: 'ms' });
    expect(readTimestamp('0', 'auto', 'UTC')).toEqual({ ms: 0, read: 's' });
    expect(readTimestamp('-86400', 'auto', 'UTC')).toEqual({ ms: -86_400_000, read: 's' });
  });

  it('takes the unit it is told over the guess', () => {
    expect(readTimestamp('1700000000', 'ms', 'UTC').ms).toBe(1_700_000_000);
    expect(readTimestamp('1700000000123', 's', 'UTC').ms).toBe(1_700_000_000_123_000);
  });

  it('reads fractional seconds', () => {
    expect(readTimestamp('1700000000.5', 'auto', 'UTC').ms).toBe(1_700_000_000_500);
  });

  it('refuses microseconds and nanoseconds with a way out', () => {
    expect(() => readTimestamp('1700000000123456', 'auto', 'UTC')).toThrow(/microseconds/);
  });

  it('refuses a timestamp JavaScript dates cannot hold', () => {
    expect(() => readTimestamp('9000000000000000', 'ms', 'UTC')).toThrow(/275,760/);
  });
});

describe('reading a date', () => {
  it('reads ISO 8601 with Z or an offset', () => {
    expect(readTimestamp('2023-11-14T22:13:20Z', 'auto', 'UTC')).toEqual({ ms: 1_700_000_000_000, read: 'iso' });
    expect(readTimestamp('2023-11-15T03:43:20+05:30', 'auto', 'UTC').ms).toBe(1_700_000_000_000);
    expect(readTimestamp('2023-11-14T22:13:20.250Z', 'auto', 'UTC').ms).toBe(1_700_000_000_250);
    expect(readTimestamp('2023-11-14 22:13:20Z', 'auto', 'UTC').ms).toBe(1_700_000_000_000);
  });

  it('reads a date with no offset as a time in the chosen zone', () => {
    expect(readTimestamp('2023-11-14T17:13:20', 'auto', 'America/New_York').ms).toBe(1_700_000_000_000);
    expect(readTimestamp('2023-11-15', 'auto', 'UTC').ms).toBe(Date.UTC(2023, 10, 15));
    expect(readTimestamp('2023-07-01T12:00', 'auto', 'Europe/London').ms).toBe(Date.UTC(2023, 6, 1, 11));
  });

  it('reads a leap day and a year below 100 with an offset', () => {
    expect(readTimestamp('2024-02-29T00:00:00Z', 'auto', 'UTC').ms).toBe(Date.UTC(2024, 1, 29));
    expect(new Date(readTimestamp('0050-06-01T00:00:00Z', 'auto', 'UTC').ms).getUTCFullYear()).toBe(50);
  });

  it('reads an HTTP date', () => {
    expect(readTimestamp('Tue, 14 Nov 2023 22:13:20 GMT', 'auto', 'UTC').ms).toBe(1_700_000_000_000);
  });

  it('names a date that does not exist', () => {
    expect(() => readTimestamp('2023-02-30', 'auto', 'UTC')).toThrow(/February 2023 has 28 days/);
    expect(() => readTimestamp('2023-13-01', 'auto', 'UTC')).toThrow(/month 13/);
    expect(() => readTimestamp('2023-01-01T25:00', 'auto', 'UTC')).toThrow(/hour 25/);
  });

  it('says what it accepts when it cannot read the input', () => {
    expect(() => readTimestamp('next tuesday', 'auto', 'UTC')).toThrow(/Unix timestamp/);
  });
});

describe('writing a moment', () => {
  it('writes Unix seconds, keeping a fraction only when there is one', () => {
    expect(unixSeconds(1_700_000_000_000)).toBe('1700000000');
    expect(unixSeconds(1_700_000_000_500)).toBe('1700000000.5');
    expect(unixSeconds(-1500)).toBe('-1.5');
  });

  it('writes ISO 8601 with the zone’s own offset, across daylight saving', () => {
    expect(isoInZone(1_700_000_000_000, 'Asia/Kolkata')).toBe('2023-11-15T03:43:20+05:30');
    expect(isoInZone(1_700_000_000_000, 'America/New_York')).toBe('2023-11-14T17:13:20-05:00');
    expect(isoInZone(Date.UTC(2023, 6, 1, 12), 'America/New_York')).toBe('2023-07-01T08:00:00-04:00');
    expect(isoInZone(1_700_000_000_250, 'UTC')).toBe('2023-11-14T22:13:20.250+00:00');
  });
});

describe('relative time', () => {
  const now = Date.UTC(2024, 0, 10, 12);
  it('says how long ago or how far ahead, in the largest whole unit', () => {
    expect(relativeTime(now, now)).toBe('now');
    expect(relativeTime(now - 30_000, now)).toBe('30 seconds ago');
    expect(relativeTime(now - 60_000, now)).toBe('1 minute ago');
    expect(relativeTime(now + 2 * 3600_000, now)).toBe('in 2 hours');
    expect(relativeTime(now - 3 * 86400_000, now)).toBe('3 days ago');
    expect(relativeTime(now - 400 * 86400_000, now)).toBe('1 year ago');
    expect(relativeTime(now + 60 * 86400_000, now)).toBe('in 1 month');
  });
});
