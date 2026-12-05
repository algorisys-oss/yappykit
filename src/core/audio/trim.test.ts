import { describe, it, expect } from 'vitest';
import { clampTrim, MIN_TRIM_SEC } from './trim';

describe('clampTrim', () => {
  it('keeps a range inside the file', () => {
    expect(clampTrim(0.25, 1.75, 2)).toEqual({ start: 0.25, end: 1.75 });
  });
  it('pulls an end past the file back to its end, and a negative start to zero', () => {
    expect(clampTrim(-1, 9, 2)).toEqual({ start: 0, end: 2 });
  });
  it('refuses a range too short to keep, or inverted', () => {
    expect(clampTrim(1, 1 + MIN_TRIM_SEC / 2, 2)).toBeNull();
    expect(clampTrim(1.5, 0.5, 2)).toBeNull();
    expect(clampTrim(Number.NaN, 1, 2)).toBeNull();
  });
});
