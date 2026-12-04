import { describe, it, expect } from 'vitest';
import { countdownTo } from './countdown-to';

const NOW = Date.UTC(2026, 11, 4, 12, 0, 0);

describe('countdown to a moment', () => {
  it('splits the time left into days, hours, minutes and seconds', () => {
    expect(countdownTo(NOW + ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000, NOW)).toEqual({
      past: false,
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    });
  });

  it('rounds the time left up, so it reads 0:00:01 until zero and not 0:00:00 early', () => {
    expect(countdownTo(NOW + 500, NOW)).toMatchObject({ past: false, seconds: 1 });
    expect(countdownTo(NOW + 60_000, NOW + 1)).toMatchObject({ minutes: 1, seconds: 0 });
  });

  it('counts up after the moment, rounded down', () => {
    expect(countdownTo(NOW, NOW)).toEqual({ past: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
    expect(countdownTo(NOW - 90_500, NOW)).toEqual({ past: true, days: 0, hours: 0, minutes: 1, seconds: 30 });
  });
});
