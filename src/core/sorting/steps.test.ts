import { describe, expect, it } from 'vitest';
import { ALGORITHMS, sortSteps, applyStep, randomArray, type Algorithm } from './steps';

const ALL = Object.keys(ALGORITHMS) as Algorithm[];

describe('sortSteps', () => {
  for (const algo of ALL) {
    it(`${algo}: replaying its steps sorts the array, and it reports what it did`, () => {
      const start = [5, 3, 8, 1, 9, 2, 7, 4, 6, 3];
      const a = [...start];
      const { steps, comparisons, writes } = sortSteps(algo, start);
      for (const s of steps) applyStep(a, s);
      expect(a).toEqual([...start].sort((x, y) => x - y));
      expect(comparisons).toBe(steps.filter((s) => s.kind === 'compare').length);
      expect(writes).toBeGreaterThan(0);
      expect(start).toEqual([5, 3, 8, 1, 9, 2, 7, 4, 6, 3]);
    });
  }

  it('bubble sort on a sorted array compares n - 1 times and writes nothing', () => {
    const r = sortSteps('bubble', [1, 2, 3, 4, 5]);
    expect(r.comparisons).toBe(4);
    expect(r.writes).toBe(0);
  });
});

describe('randomArray', () => {
  it('gives n values between 5 and 100', () => {
    const a = randomArray(50, Math.random);
    expect(a).toHaveLength(50);
    for (const v of a) {
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(100);
    }
  });
});
