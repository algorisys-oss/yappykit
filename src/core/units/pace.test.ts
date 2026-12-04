import { describe, it, expect } from 'vitest';
import { RACES, formatDuration, parseDuration, solvePace, KM_PER_MILE } from './pace';

describe('reading a duration', () => {
  it('reads h:mm:ss, mm:ss and plain minutes', () => {
    expect(parseDuration('1:02:03', 'Time')).toBe(3723);
    expect(parseDuration('25:00', 'Time')).toBe(1500);
    expect(parseDuration('45', 'Time')).toBe(2700);
    expect(parseDuration('4:59.5', 'Pace')).toBe(299.5);
  });

  it('refuses nonsense with the field name', () => {
    expect(() => parseDuration('', 'Time')).toThrow('Enter Time, such as 25:00 or 1:45:30.');
    expect(() => parseDuration('1:75', 'Time')).toThrow(/Time/);
    expect(() => parseDuration('a:b', 'Pace')).toThrow(/Pace/);
    expect(() => parseDuration('0:00', 'Time')).toThrow(/more than zero/);
  });
});

describe('formatting a duration', () => {
  it('rounds to the second and shows hours only when there are some', () => {
    expect(formatDuration(300)).toBe('5:00');
    expect(formatDuration(482.8032)).toBe('8:03');
    expect(formatDuration(12_658.5)).toBe('3:30:59');
    expect(formatDuration(59.6)).toBe('1:00');
  });
});

describe('solving pace, time or distance', () => {
  it('finds the pace from a distance and a time', () => {
    const r = solvePace({ distanceKm: 5, timeS: 1500 });
    expect(r.paceSPerKm).toBe(300);
    expect(r.paceSPerMile).toBeCloseTo(482.8032, 4);
    expect(r.speedKmh).toBe(12);
  });

  it('finds the time from a distance and a pace', () => {
    expect(solvePace({ distanceKm: 42.195, paceSPerKm: 300 }).timeS).toBeCloseTo(12_658.5, 6);
  });

  it('finds the distance from a time and a pace', () => {
    expect(solvePace({ timeS: 3600, paceSPerKm: 360 }).distanceKm).toBe(10);
  });

  it('knows the race distances and the mile', () => {
    expect(KM_PER_MILE).toBe(1.609344);
    expect(RACES.find((r) => r.id === 'half')!.km).toBe(21.0975);
    expect(RACES.find((r) => r.id === 'marathon')!.km).toBe(42.195);
  });

  it('needs two of the three', () => {
    expect(() => solvePace({ distanceKm: 5 })).toThrow(/two/);
  });
});
