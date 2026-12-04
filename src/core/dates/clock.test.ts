import { describe, it, expect } from 'vitest';
import { addToClock, clockDifference, dayLabel, formatClock, parseClock } from './clock';

const H = 3_600_000;
const M = 60_000;

describe('reading a time of day', () => {
  it('reads 24-hour and 12-hour forms', () => {
    expect(parseClock('9:30')).toBe(9.5 * H);
    expect(parseClock('09:30:15')).toBe(9.5 * H + 15_000);
    expect(parseClock('21:30')).toBe(21.5 * H);
    expect(parseClock('9:30 pm')).toBe(21.5 * H);
    expect(parseClock('9pm')).toBe(21 * H);
    expect(parseClock('12:00 AM')).toBe(0);
    expect(parseClock('12 p.m.')).toBe(12 * H);
  });

  it('refuses times a clock does not show', () => {
    expect(() => parseClock('24:00')).toThrow('0 to 23');
    expect(() => parseClock('13:00 pm')).toThrow('1 to 12');
    expect(() => parseClock('9:75')).toThrow('0 to 59');
    expect(() => parseClock('noonish')).toThrow('14:30');
    expect(() => parseClock('')).toThrow('Enter a time');
  });

  it('writes both clock styles, seconds only when there are some', () => {
    expect(formatClock(21.5 * H)).toEqual({ h24: '21:30', h12: '9:30 PM' });
    expect(formatClock(15_000)).toEqual({ h24: '00:00:15', h12: '12:00:15 AM' });
    expect(formatClock(12 * H).h12).toBe('12:00 PM');
  });
});

describe('clock arithmetic', () => {
  it('wraps past midnight and counts the days crossed', () => {
    expect(addToClock(9.5 * H, 16 * H)).toEqual({ clockMs: 1.5 * H, dayOffset: 1 });
    expect(addToClock(H, -2 * H)).toEqual({ clockMs: 23 * H, dayOffset: -1 });
    expect(addToClock(0, 50 * H)).toEqual({ clockMs: 2 * H, dayOffset: 2 });
    expect(addToClock(10 * H, 30 * M)).toEqual({ clockMs: 10.5 * H, dayOffset: 0 });
  });

  it('measures from start to end, across midnight when the end is earlier', () => {
    expect(clockDifference(9 * H, 17.5 * H)).toEqual({ ms: 8.5 * H, crossesMidnight: false });
    expect(clockDifference(22 * H, 6.5 * H)).toEqual({ ms: 8.5 * H, crossesMidnight: true });
    expect(clockDifference(8 * H, 8 * H)).toEqual({ ms: 0, crossesMidnight: false });
  });

  it('says which day the result lands on', () => {
    expect(dayLabel(0)).toBe('the same day');
    expect(dayLabel(1)).toBe('the next day');
    expect(dayLabel(-1)).toBe('the day before');
    expect(dayLabel(3)).toBe('3 days later');
    expect(dayLabel(-2)).toBe('2 days earlier');
  });
});
