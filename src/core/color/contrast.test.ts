import { describe, expect, it } from 'vitest';
import { checkContrast, flatten, formatRatio, nearestPassing } from './contrast';
import { contrastRatio } from './palette';

const BLACK = { r: 0, g: 0, b: 0 };
const WHITE = { r: 255, g: 255, b: 255 };

describe('checkContrast', () => {
  it('gives 21:1 for black on white, passing everything', () => {
    const r = checkContrast(BLACK, WHITE);
    expect(r.ratio).toBeCloseTo(21);
    expect(r.normalAA && r.normalAAA && r.largeAA && r.largeAAA && r.ui).toBe(true);
  });

  it('passes #767676 on white for AA body text and fails AAA', () => {
    const r = checkContrast({ r: 0x76, g: 0x76, b: 0x76 }, WHITE);
    expect(formatRatio(r.ratio)).toBe('4.54');
    expect(r.normalAA).toBe(true);
    expect(r.normalAAA).toBe(false);
    expect(r.largeAAA).toBe(true);
  });

  it('does not round a near miss up into a pass', () => {
    // #777777 on white is 4.478:1, which shows as 4.47 and fails 4.5.
    const r = checkContrast({ r: 0x77, g: 0x77, b: 0x77 }, WHITE);
    expect(formatRatio(r.ratio)).toBe('4.47');
    expect(r.normalAA).toBe(false);
    expect(r.largeAA).toBe(true);
    expect(r.ui).toBe(true);
  });
});

describe('flatten', () => {
  it('blends a see-through colour over what is behind it', () => {
    expect(flatten({ r: 0, g: 0, b: 0 }, 0.5, WHITE)).toEqual({ r: 128, g: 128, b: 128 });
    expect(flatten({ r: 10, g: 20, b: 30 }, 1, WHITE)).toEqual({ r: 10, g: 20, b: 30 });
  });
});

describe('nearestPassing', () => {
  it('returns the colour itself when it already passes', () => {
    expect(nearestPassing(BLACK, WHITE, 4.5)).toEqual(BLACK);
  });

  it('darkens a light grey on white just enough to reach 4.5:1', () => {
    const fixed = nearestPassing({ r: 0x99, g: 0x99, b: 0x99 }, WHITE, 4.5)!;
    expect(contrastRatio(fixed, WHITE)).toBeGreaterThanOrEqual(4.5);
    // One step lighter would fail, so this is the nearest, not just a pass.
    expect(fixed.r).toBe(0x76);
  });

  it('keeps the hue while it moves the lightness', () => {
    const blue = { r: 0x60, g: 0xa5, b: 0xfa };
    const fixed = nearestPassing(blue, WHITE, 4.5)!;
    expect(contrastRatio(fixed, WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(fixed.b).toBeGreaterThan(fixed.r);
    expect(fixed.b).toBeGreaterThan(fixed.g);
  });

  it('goes lighter on a dark background', () => {
    const fixed = nearestPassing({ r: 0x55, g: 0x55, b: 0x55 }, { r: 0x15, g: 0x17, b: 0x2e }, 4.5)!;
    expect(fixed.r).toBeGreaterThan(0x55);
  });

  it('says so when no lightness of this colour can pass', () => {
    // Mid grey reaches at most 5.3:1 with anything, so 7:1 is out of reach.
    expect(nearestPassing({ r: 0x80, g: 0x80, b: 0x80 }, { r: 0x77, g: 0x77, b: 0x77 }, 7)).toBeNull();
  });
});
