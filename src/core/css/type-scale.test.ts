import { describe, it, expect } from 'vitest';
import { nearestPreset, ratioToReach, stepName, typeScale, typeScaleCss, TYPE_RATIOS } from './type-scale';

describe('typeScale', () => {
  it('multiplies the base by the ratio for each step', () => {
    const s = typeScale({ base: 16, ratio: 1.25, up: 5, down: 2 });
    expect(s.map((x) => x.step)).toEqual([-2, -1, 0, 1, 2, 3, 4, 5]);
    expect(s.map((x) => x.px)).toEqual([10.24, 12.8, 16, 20, 25, 31.25, 39.0625, 48.828125]);
    expect(s.map((x) => x.name)).toEqual(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']);
  });

  it('refuses a ratio of 1 or less', () => {
    expect(() => typeScale({ base: 16, ratio: 1, up: 3, down: 0 })).toThrow('more than 1');
  });
});

describe('stepName', () => {
  it('names steps the way utility frameworks do', () => {
    expect([-4, -3, -2, -1, 0, 1, 2, 3].map(stepName)).toEqual(['3xs', '2xs', 'xs', 'sm', 'base', 'lg', 'xl', '2xl']);
  });
});

describe('ratioToReach', () => {
  it('solves the ratio that takes the base to the largest heading', () => {
    expect(ratioToReach(16, 48, 5)).toBeCloseTo(1.24573, 5);
  });

  it('names the nearest musical preset', () => {
    expect(nearestPreset(1.24573)).toEqual(TYPE_RATIOS.find((r) => r.ratio === 1.25));
    expect(nearestPreset(1.6)?.name).toBe('Golden ratio');
  });

  it('refuses a heading no bigger than the base', () => {
    expect(() => ratioToReach(16, 16, 5)).toThrow('bigger than the base');
  });
});

describe('typeScaleCss', () => {
  it('writes custom properties in rem against the root', () => {
    const css = typeScaleCss(typeScale({ base: 16, ratio: 1.25, up: 5, down: 2 }), 'rem', 16);
    expect(css).toBe(
      [
        ':root {',
        '  --text-xs: 0.64rem;',
        '  --text-sm: 0.8rem;',
        '  --text-base: 1rem;',
        '  --text-lg: 1.25rem;',
        '  --text-xl: 1.5625rem;',
        '  --text-2xl: 1.9531rem;',
        '  --text-3xl: 2.4414rem;',
        '  --text-4xl: 3.0518rem;',
        '}',
      ].join('\n'),
    );
  });

  it('writes pixels when asked', () => {
    const css = typeScaleCss(typeScale({ base: 16, ratio: 1.5, up: 1, down: 0 }), 'px', 16);
    expect(css).toBe(':root {\n  --text-base: 16px;\n  --text-lg: 24px;\n}');
  });
});
