import { describe, it, expect } from 'vitest';
import { tapeFilters, semitonesFor, MIN_RATE, MAX_RATE } from './speed';
import { AudioJobError } from './format';

describe('tapeFilters', () => {
  it('plays the samples faster, then resamples back to the source rate', () => {
    expect(tapeFilters(1.5, 16000)).toEqual(['asetrate=24000', 'aresample=16000']);
    expect(tapeFilters(0.5, 44100)).toEqual(['asetrate=22050', 'aresample=44100']);
  });
  it('clamps the speed', () => {
    expect(tapeFilters(100, 1000)).toEqual([`asetrate=${1000 * MAX_RATE}`, 'aresample=1000']);
    expect(tapeFilters(0, 1000)).toEqual([`asetrate=${1000 * MIN_RATE}`, 'aresample=1000']);
  });
  it('cannot work without the sample rate', () => {
    expect(() => tapeFilters(2, null)).toThrow(AudioJobError);
  });
});

it('says how far the pitch moves', () => {
  expect(semitonesFor(2)).toBeCloseTo(12, 5);
  expect(semitonesFor(0.5)).toBeCloseTo(-12, 5);
  expect(semitonesFor(1.5)).toBeCloseTo(7.02, 2);
});
