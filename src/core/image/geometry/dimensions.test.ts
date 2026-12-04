import { describe, expect, it } from 'vitest';
import { describeImage, formatMegapixels, nearestRatio } from './dimensions';

describe('nearestRatio', () => {
  it('names an exact common ratio', () => {
    expect(nearestRatio(1920, 1080)).toEqual({ label: '16:9', exact: true });
    expect(nearestRatio(64, 48)).toEqual({ label: '4:3', exact: true });
  });
  it('turns the ratio for a portrait picture', () => {
    expect(nearestRatio(1080, 1350)).toEqual({ label: '4:5', exact: true });
    expect(nearestRatio(1080, 1920)).toEqual({ label: '9:16', exact: true });
  });
  it('always names the nearest, even when it is not close', () => {
    expect(nearestRatio(1366, 768)).toEqual({ label: '16:9', exact: false });
    expect(nearestRatio(1000, 300)).toEqual({ label: '32:9', exact: false });
    expect(nearestRatio(300, 1000)).toEqual({ label: '9:32', exact: false });
  });
});

describe('formatMegapixels', () => {
  it('shows enough digits to be useful', () => {
    expect(formatMegapixels(64 * 48)).toBe('0.003 MP');
    expect(formatMegapixels(1080 * 1080)).toBe('1.2 MP');
    expect(formatMegapixels(4032 * 3024)).toBe('12.2 MP');
    expect(formatMegapixels(640 * 480)).toBe('0.31 MP');
  });
});

describe('describeImage', () => {
  it('gives every number for one picture', () => {
    expect(describeImage(64, 48, 300)).toEqual({
      size: '64 × 48',
      ratio: '4:3',
      nearest: '4:3',
      nearestExact: true,
      decimal: 1.3333,
      megapixels: '0.003 MP',
      printIn: '0.21 × 0.16 in',
      printCm: '0.54 × 0.41 cm',
    });
  });
  it('prints a 12 MP photo at 300 dpi', () => {
    expect(describeImage(4032, 3024, 300)).toMatchObject({ printIn: '13.44 × 10.08 in', printCm: '34.14 × 25.6 cm' });
  });
});
