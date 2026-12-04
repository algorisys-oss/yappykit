import { describe, it, expect } from 'vitest';
import { parseList, summarize, parsePairs, weightedMean } from './average';

describe('reading a list', () => {
  it('splits on commas, spaces, semicolons and new lines', () => {
    expect(parseList('1, 2;3\n4  5')).toEqual([1, 2, 3, 4, 5]);
  });
  it('keeps a thousands comma only when it is followed by three digits and no space', () => {
    expect(parseList('1,000 2,500')).toEqual([1000, 2500]);
    expect(parseList('1,2,3')).toEqual([1, 2, 3]);
  });
  it('names the item it cannot read', () => {
    expect(() => parseList('1 2 x 4')).toThrow('"x" is not a number (item 3).');
  });
});

describe('summarizing a list', () => {
  it('gives mean, median, mode, range, sum and count', () => {
    const s = summarize([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(s.count).toBe(8);
    expect(s.sum).toBe(40);
    expect(s.mean).toBe(5);
    expect(s.median).toBe(4.5);
    expect(s.modes).toEqual([4]);
    expect(s.min).toBe(2);
    expect(s.max).toBe(9);
    expect(s.range).toBe(7);
    expect(s.populationSd).toBe(2);
    expect(s.sampleSd).toBeCloseTo(Math.sqrt(32 / 7), 12);
  });
  it('reports no mode when every value is equally common, and several when tied', () => {
    expect(summarize([1, 2, 3]).modes).toEqual([]);
    expect(summarize([1, 1, 2, 2, 3]).modes).toEqual([1, 2]);
  });
  it('takes the middle value of an odd list', () => {
    expect(summarize([9, 1, 5]).median).toBe(5);
  });
  it('needs at least one number', () => {
    expect(() => summarize([])).toThrow(/at least one/);
  });
});

describe('weighted mean', () => {
  it('reads value and weight pairs, one per line', () => {
    expect(parsePairs('90 20\n80, 30\n70 50')).toEqual([[90, 20], [80, 30], [70, 50]]);
  });
  it('weights each value', () => {
    // (90×20 + 80×30 + 70×50) / 100 = 77
    expect(weightedMean([[90, 20], [80, 30], [70, 50]])).toEqual({ mean: 77, totalWeight: 100 });
  });
  it('refuses a line without a weight and weights that sum to zero', () => {
    expect(() => parsePairs('90\n80 1')).toThrow('Line 1 needs a value and a weight.');
    expect(() => weightedMean([[1, 0], [2, 0]])).toThrow(/add up to 0/);
  });
});
