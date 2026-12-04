import { describe, it, expect } from 'vitest';
import { otherMeans } from './means';

describe('geometric and harmonic means', () => {
  it('gives both for positive numbers', () => {
    const m = otherMeans([2, 8]);
    expect(m.geometric).toBeCloseTo(4, 12);
    expect(m.harmonic).toBeCloseTo(3.2, 12);
  });
  it('matches the textbook speed example: 60 out and 40 back averages 48', () => {
    expect(otherMeans([60, 40]).harmonic).toBeCloseTo(48, 12);
  });
  it('does not overflow on large values', () => {
    expect(otherMeans([1e200, 1e200, 1e200]).geometric).toBeCloseTo(1e200, -188);
  });
  it('gives neither when any value is 0 or negative', () => {
    expect(otherMeans([4, 0, 9])).toEqual({ geometric: null, harmonic: null });
    expect(otherMeans([4, -1])).toEqual({ geometric: null, harmonic: null });
  });
});
