import { describe, it, expect } from 'vitest';
import { contrastOf, formatRatio, parseHex, rgba, shade, wcagVerdict } from './colour';

describe('parseHex', () => {
  it('reads six and three digit hex, in any case', () => {
    expect(parseHex('#FF8000')).toEqual({ r: 255, g: 128, b: 0 });
    expect(parseHex(' #0f8 ')).toEqual({ r: 0, g: 255, b: 136 });
  });

  it('refuses anything else', () => {
    expect(parseHex('red')).toBeNull();
    expect(parseHex('#12345')).toBeNull();
  });
});

describe('rgba', () => {
  it('writes a hex at an opacity as rgba', () => {
    expect(rgba('#000000', 0.25)).toBe('rgba(0, 0, 0, 0.25)');
    expect(rgba('#fff', 0.333)).toBe('rgba(255, 255, 255, 0.33)');
  });

  it('keeps the colour as typed when it is fully opaque', () => {
    expect(rgba('#3d5afe', 1)).toBe('#3d5afe');
    expect(rgba('tomato', 1)).toBe('tomato');
  });

  it('falls back to color-mix for a colour that is not hex', () => {
    expect(rgba('tomato', 0.4)).toBe('color-mix(in srgb, tomato 40%, transparent)');
  });
});

describe('shade', () => {
  it('mixes towards white for a positive amount and black for a negative one', () => {
    expect(shade('#808080', 0.5)).toBe('#c0c0c0');
    expect(shade('#808080', -0.5)).toBe('#404040');
    expect(shade('#123456', 0)).toBe('#123456');
  });

  it('leaves a colour it cannot read alone', () => {
    expect(shade('tomato', 0.2)).toBe('tomato');
  });
});

describe('contrastOf', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrastOf('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrastOf('#e0e5ec', '#e0e5ec')).toBeCloseTo(1, 5);
  });

  it('composites a see-through foreground over its background first', () => {
    // Black at 50% over white is #808080 (128), which is 3.95:1 against white.
    expect(contrastOf('#ffffff', { color: '#000000', alpha: 0.5, over: '#ffffff' })).toBeCloseTo(3.95, 2);
  });

  it('is null when a colour is not hex', () => {
    expect(contrastOf('tomato', '#fff')).toBeNull();
  });
});

describe('formatRatio and wcagVerdict', () => {
  it('rounds down, so 4.499 never reads as a pass', () => {
    expect(formatRatio(4.499)).toBe('4.49:1');
    expect(formatRatio(21)).toBe('21:1');
  });

  it('names the WCAG level for body text', () => {
    expect(wcagVerdict(7.2)).toBe('AAA');
    expect(wcagVerdict(4.5)).toBe('AA');
    expect(wcagVerdict(3.2)).toBe('AA large text only');
    expect(wcagVerdict(2.1)).toBe('Fails');
  });
});
