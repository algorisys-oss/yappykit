import { describe, it, expect } from 'vitest';
import { bucketPeaks, columnPeaks, visibleRange } from './peaks';

describe('bucketPeaks', () => {
  it('keeps the lowest and highest sample of each bucket, including a short last one', () => {
    const b = bucketPeaks(Float32Array.of(0.1, -0.5, 0.3, 0.9, -0.2), 2);
    expect(Array.from(b.min)).toEqual([-0.5, 0.3, -0.2].map(Math.fround));
    expect(Array.from(b.max)).toEqual([0.1, 0.9, -0.2].map(Math.fround));
  });
});

describe('columnPeaks', () => {
  it('folds many values into each column', () => {
    const v = Float32Array.from({ length: 100 }, (_, i) => i / 100);
    const c = columnPeaks(v, v, 0, 100, 4);
    expect(c.min[0]).toBeCloseTo(0);
    expect(c.max[0]).toBeCloseTo(0.24);
    expect(c.max[3]).toBeCloseTo(0.99);
  });

  it('never leaves a column empty when there are fewer values than columns', () => {
    const v = Float32Array.of(-1, 1);
    const c = columnPeaks(v, v, 0, 2, 4);
    expect(Array.from(c.max)).toEqual([-1, -1, 1, 1]);
  });

  it('reads only the range asked for', () => {
    const v = Float32Array.of(5, 0, 0, 5);
    const c = columnPeaks(v, v, 1, 3, 1);
    expect(c.max[0]).toBe(0);
  });
});

describe('visibleRange', () => {
  it('shows everything at zoom 1 and a slice centred on the position when zoomed', () => {
    expect(visibleRange(10, 1, 0.5)).toEqual({ start: 0, end: 10 });
    expect(visibleRange(10, 4, 0.5)).toEqual({ start: 3.75, end: 6.25 });
  });
  it('stops at the ends instead of running past them', () => {
    expect(visibleRange(10, 4, 0)).toEqual({ start: 0, end: 2.5 });
    expect(visibleRange(10, 4, 1)).toEqual({ start: 7.5, end: 10 });
  });
});
