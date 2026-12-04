import { describe, it, expect } from 'vitest';
import { formatHms, MAX_DURATION_CHARS, parseDurationMs, sumDurations, toIsoDuration } from './duration';

const H = 3_600_000;
const M = 60_000;

describe('reading a duration', () => {
  it('reads units, spaced or run together, in words or letters', () => {
    expect(parseDurationMs('1h 30m')).toBe(90 * M);
    expect(parseDurationMs('1h30m')).toBe(90 * M);
    expect(parseDurationMs('90 min')).toBe(90 * M);
    expect(parseDurationMs('1.5h')).toBe(90 * M);
    expect(parseDurationMs('1 hour and 30 minutes')).toBe(90 * M);
    expect(parseDurationMs('2 days, 3 hrs')).toBe(51 * H);
    expect(parseDurationMs('1w')).toBe(168 * H);
    expect(parseDurationMs('45s')).toBe(45_000);
  });

  it('reads clock forms', () => {
    expect(parseDurationMs('2:20:00')).toBe(140 * M);
    expect(parseDurationMs('0:00:01.250')).toBe(1250);
  });

  it('reads two-part clock forms the way the page says', () => {
    expect(parseDurationMs('1:30')).toBe(90 * M);
    expect(parseDurationMs('1:30', { twoPart: 'ms' })).toBe(90_000);
    expect(parseDurationMs('1:30.5', { twoPart: 'ms' })).toBe(90_500);
  });

  it('reads a bare number in the unit the page says', () => {
    expect(parseDurationMs('25')).toBe(25 * M);
    expect(parseDurationMs('25', { bare: 's' })).toBe(25_000);
  });

  it('reads ISO 8601 durations with days, hours, minutes and seconds', () => {
    expect(parseDurationMs('PT1H30M')).toBe(90 * M);
    expect(parseDurationMs('P1DT2H')).toBe(26 * H);
    expect(parseDurationMs('pt1.5s')).toBe(1500);
    expect(parseDurationMs('P2W')).toBe(336 * H);
  });

  it('refuses what it cannot read exactly, saying why', () => {
    expect(() => parseDurationMs('')).toThrow('Enter a duration');
    expect(() => parseDurationMs('soon')).toThrow('1h 30m');
    expect(() => parseDurationMs('1:75')).toThrow('0 to 59');
    expect(() => parseDurationMs('P1M')).toThrow('no fixed length');
    expect(() => parseDurationMs('3 months')).toThrow('no fixed length');
  });
});

describe('writing a duration', () => {
  it('writes hours:minutes:seconds, hours not rolled into days', () => {
    expect(formatHms(90 * M)).toBe('1:30:00');
    expect(formatHms(26 * H)).toBe('26:00:00');
    expect(formatHms(90_500)).toBe('0:01:30.500');
    expect(formatHms(-H)).toBe('-1:00:00');
  });

  it('writes ISO 8601 durations in hours, which are always exact', () => {
    expect(toIsoDuration(90 * M)).toBe('PT1H30M');
    expect(toIsoDuration(26 * H)).toBe('PT26H');
    expect(toIsoDuration(0)).toBe('PT0S');
    expect(toIsoDuration(1500)).toBe('PT1.5S');
    expect(toIsoDuration(-H)).toBe('-PT1H');
  });
});

describe('adding a list of durations', () => {
  it('adds lines, subtracts lines that start with a minus, and skips blanks', () => {
    const r = sumDurations('1h 30m\n+ 2:20:00\n\n- 45m');
    expect(r.totalMs).toBe(185 * M);
    expect(r.count).toBe(3);
  });

  it('names the line it cannot read', () => {
    expect(() => sumDurations('1h\nlunch')).toThrow('Line 2');
  });

  it('refuses a list past the cap', () => {
    expect(() => sumDurations('1h\n'.repeat(MAX_DURATION_CHARS))).toThrow('too long');
  });
});
