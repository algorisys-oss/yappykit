import { describe, it, expect } from 'vitest';
import { wholeFromPart, applyChange, beforeChange } from './percentage-solve';

describe('percentage, solved the other ways round', () => {
  it('finds the whole from a part and its percentage', () => {
    // 30 is 20% of 150
    expect(wholeFromPart(30, 20)).toBeCloseTo(150, 10);
    expect(() => wholeFromPart(30, 0)).toThrow(/0%/);
  });

  it('raises or lowers a value by a percentage', () => {
    expect(applyChange(80, 25)).toBeCloseTo(100, 10);
    expect(applyChange(100, -20)).toBeCloseTo(80, 10);
  });

  it('finds the value before a percentage change', () => {
    // A price that rose 25% to 100 started at 80, not at 75.
    expect(beforeChange(100, 25)).toBeCloseTo(80, 10);
    expect(beforeChange(80, -20)).toBeCloseTo(100, 10);
    expect(() => beforeChange(0, -100)).toThrow(/100%/);
  });
});
