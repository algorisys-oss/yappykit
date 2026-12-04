import { describe, it, expect } from 'vitest';
import { spacingCss, spacingScale } from './spacing-scale';

describe('spacingScale', () => {
  it('spreads even steps from the smallest to the largest, on the grid', () => {
    const s = spacingScale({ smallest: 4, largest: 64, steps: 8, growth: 'even', snap: 4 });
    expect(s.values).toEqual([4, 12, 20, 28, 40, 48, 56, 64]);
    expect(s.merged).toBe(0);
  });

  it('grows each step by the same factor, and merges steps that snap together', () => {
    const s = spacingScale({ smallest: 4, largest: 64, steps: 8, growth: 'growing', snap: 4 });
    expect(s.values).toEqual([4, 8, 12, 20, 28, 44, 64]);
    expect(s.merged).toBe(1);
  });

  it('gives the familiar 4px scale from 4 to 64 in 7 growing steps', () => {
    expect(spacingScale({ smallest: 4, largest: 64, steps: 7, growth: 'growing', snap: 4 })).toEqual({
      values: [4, 8, 12, 16, 24, 40, 64],
      merged: 0,
    });
  });

  it('keeps every value a whole pixel at the smallest snap', () => {
    const s = spacingScale({ smallest: 2, largest: 10, steps: 3, growth: 'even', snap: 1 });
    expect(s.values).toEqual([2, 6, 10]);
  });

  it('never snaps below one grid unit', () => {
    expect(spacingScale({ smallest: 2, largest: 32, steps: 3, growth: 'even', snap: 8 }).values).toEqual([8, 16, 32]);
  });

  it('refuses a scale that goes the wrong way or has too few steps', () => {
    expect(() => spacingScale({ smallest: 64, largest: 4, steps: 8, growth: 'even', snap: 4 })).toThrow('bigger');
    expect(() => spacingScale({ smallest: 4, largest: 64, steps: 1, growth: 'even', snap: 4 })).toThrow('2 to 20');
  });
});

describe('spacingCss', () => {
  it('writes numbered custom properties', () => {
    expect(spacingCss([4, 8, 24], 'rem', 16)).toBe(':root {\n  --space-1: 0.25rem;\n  --space-2: 0.5rem;\n  --space-3: 1.5rem;\n}');
    expect(spacingCss([4, 8], 'px', 16)).toBe(':root {\n  --space-1: 4px;\n  --space-2: 8px;\n}');
  });
});
