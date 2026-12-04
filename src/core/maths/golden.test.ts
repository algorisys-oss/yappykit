import { describe, it, expect } from 'vitest';
import { PHI, goldenScale, goldenSplit } from './golden';

describe('golden ratio', () => {
  it('is (1 + root 5) / 2', () => {
    expect(PHI).toBeCloseTo(1.6180339887, 10);
  });

  it('splits a length so the whole is to the longer part as the longer is to the shorter', () => {
    const s = goldenSplit(960);
    expect(s.longer).toBeCloseTo(593.3126, 4);
    expect(s.shorter).toBeCloseTo(366.6874, 4);
    expect(960 / s.longer).toBeCloseTo(s.longer / s.shorter, 10);
  });

  it('builds a scale of powers of phi around a base', () => {
    const s = goldenScale(16, 1, 3);
    expect(s.map((x) => x.step)).toEqual([-1, 0, 1, 2, 3]);
    expect(s[0]!.value).toBeCloseTo(9.8885, 4);
    expect(s[1]!.value).toBe(16);
    expect(s[2]!.value).toBeCloseTo(25.8885, 4);
    expect(s[4]!.value).toBeCloseTo(67.7771, 4);
  });

  it('refuses a length of zero', () => {
    expect(() => goldenSplit(0)).toThrow('more than zero');
  });
});
