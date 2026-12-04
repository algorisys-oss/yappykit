import { describe, it, expect } from 'vitest';
import { parseRatio, scaleRatio, unitRatio } from './ratio-input';

describe('reading a typed ratio', () => {
  it('splits on colons or the word "to"', () => {
    expect(parseRatio('16:9')).toEqual([16, 9]);
    expect(parseRatio(' 4 : 6 : 8 ')).toEqual([4, 6, 8]);
    expect(parseRatio('3 to 2')).toEqual([3, 2]);
    expect(parseRatio('1,920 : 1,080')).toEqual([1920, 1080]);
  });

  it('refuses parts that are not positive numbers', () => {
    expect(() => parseRatio('16')).toThrow('at least two parts');
    expect(() => parseRatio('16:abc')).toThrow('"abc" is not a number');
    expect(() => parseRatio('16:0')).toThrow('greater than 0');
    expect(() => parseRatio('')).toThrow('Enter a ratio');
  });
});

describe('scaling a ratio', () => {
  it('fills in every part from one known part', () => {
    expect(scaleRatio([16, 9], 0, 1920)).toEqual([1920, 1080]);
    expect(scaleRatio([2, 3, 5], 2, 50)).toEqual([20, 30, 50]);
  });

  it('writes a ratio as "something to 1"', () => {
    expect(unitRatio([16, 9])[0]).toBeCloseTo(1.7778, 4);
    expect(unitRatio([3, 6, 12])).toEqual([0.25, 0.5, 1]);
  });
});
