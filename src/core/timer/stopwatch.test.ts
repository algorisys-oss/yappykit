import { describe, it, expect } from 'vitest';
import { createStopwatch, elapsedAt, formatStopwatch, lap, lapRows, start, stop } from './stopwatch';

describe('stopwatch', () => {
  it('derives elapsed time from the start instant, so no tick is ever needed', () => {
    const s = start(createStopwatch(), 1_000);
    expect(elapsedAt(s, 61_000)).toBe(60_000);
    expect(elapsedAt(createStopwatch(), 99_000)).toBe(0);
  });

  it('keeps the time it had when stopped, and carries on from there', () => {
    let s = start(createStopwatch(), 0);
    s = stop(s, 5_000);
    expect(elapsedAt(s, 50_000)).toBe(5_000);
    s = start(s, 60_000);
    expect(elapsedAt(s, 62_500)).toBe(7_500);
  });

  it('ignores a start while running and a stop or lap while stopped', () => {
    const s = start(createStopwatch(), 0);
    expect(start(s, 9_000)).toBe(s);
    const stopped = stop(s, 1_000);
    expect(stop(stopped, 2_000)).toBe(stopped);
    expect(lap(stopped, 2_000)).toBe(stopped);
  });

  it('records laps as split and total, marking the fastest and slowest', () => {
    let s = start(createStopwatch(), 0);
    s = lap(s, 10_000);
    s = lap(s, 18_000);
    s = lap(s, 30_000);
    expect(lapRows(s)).toEqual([
      { n: 1, splitMs: 10_000, totalMs: 10_000, mark: null },
      { n: 2, splitMs: 8_000, totalMs: 18_000, mark: 'fastest' },
      { n: 3, splitMs: 12_000, totalMs: 30_000, mark: 'slowest' },
    ]);
  });

  it('marks nothing with a single lap', () => {
    expect(lapRows(lap(start(createStopwatch(), 0), 4_000))[0]!.mark).toBeNull();
  });

  it('shows hundredths, cut rather than rounded, and hours once there are hours', () => {
    expect(formatStopwatch(1_209)).toBe('0:01.20');
    expect(formatStopwatch(61_999)).toBe('1:01.99');
    expect(formatStopwatch(3_723_450)).toBe('1:02:03.45');
  });
});
