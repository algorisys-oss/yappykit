import { describe, it, expect } from 'vitest';
import { relativeFrom, exactDifference } from './relative';

const NOW = Date.UTC(2026, 11, 4, 12, 0, 0);
const H = 3_600_000;
const D = 24 * H;

describe('relative time in words', () => {
  it('picks the largest whole unit and says which way', () => {
    expect(relativeFrom(NOW - 3 * D, NOW).numeric).toBe('3 days ago');
    expect(relativeFrom(NOW + 2 * H + 5 * 60_000, NOW).numeric).toBe('in 2 hours');
    expect(relativeFrom(NOW - 45_000, NOW).numeric).toBe('45 seconds ago');
  });

  it('gives the everyday phrasing Intl uses for one unit', () => {
    expect(relativeFrom(NOW - D, NOW).natural).toBe('yesterday');
    expect(relativeFrom(NOW + D, NOW).natural).toBe('tomorrow');
    expect(relativeFrom(NOW - 400 * D, NOW).natural).toBe('last year');
    expect(relativeFrom(NOW, NOW).natural).toBe('now');
  });

  it('counts months and years by average length, and says so through the unit', () => {
    expect(relativeFrom(NOW - 40 * D, NOW)).toMatchObject({ value: -1, unit: 'month' });
    expect(relativeFrom(NOW + 800 * D, NOW)).toMatchObject({ value: 2, unit: 'year' });
  });
});

describe('the exact difference', () => {
  it('breaks the gap into days, hours, minutes and seconds', () => {
    const d = exactDifference(NOW + 2 * D + 3 * H + 4 * 60_000 + 5_000, NOW);
    expect(d).toMatchObject({ future: true, days: 2, hours: 3, minutes: 4, seconds: 5 });
    expect(d.text).toBe('2 days, 3 hours, 4 minutes and 5 seconds');
  });

  it('drops the zero parts and handles the past', () => {
    const d = exactDifference(NOW - 90_000, NOW);
    expect(d.future).toBe(false);
    expect(d.text).toBe('1 minute and 30 seconds');
    expect(exactDifference(NOW, NOW).text).toBe('0 seconds');
  });
});
