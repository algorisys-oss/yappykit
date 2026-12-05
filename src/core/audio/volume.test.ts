import { describe, it, expect } from 'vitest';
import { volumeFilters, perceivedRatio, VOLUME_PRESETS, MIN_DB, MAX_DB } from './volume';

describe('volumeFilters', () => {
  it('changes the gain in decibels', () => {
    expect(volumeFilters(-6, true)).toEqual(['volume=-6dB']);
  });
  it('holds raised peaks under full scale only when asked', () => {
    expect(volumeFilters(10, true)).toEqual(['volume=10dB', 'alimiter=limit=0.97:level=0']);
    expect(volumeFilters(10, false)).toEqual(['volume=10dB']);
  });
  it('clamps to the offered range', () => {
    expect(volumeFilters(99, false)).toEqual([`volume=${MAX_DB}dB`]);
    expect(volumeFilters(-99, false)).toEqual([`volume=${MIN_DB}dB`]);
  });
});

describe('perceivedRatio', () => {
  it('treats 10 dB as twice as loud, the usual rule of thumb', () => {
    expect(perceivedRatio(10)).toBeCloseTo(2, 5);
    expect(perceivedRatio(-10)).toBeCloseTo(0.5, 5);
    expect(perceivedRatio(0)).toBe(1);
  });
});

it('offers twice as loud as +10 dB', () => {
  expect(VOLUME_PRESETS.find((p) => p.id === 'twice')?.db).toBe(10);
});
