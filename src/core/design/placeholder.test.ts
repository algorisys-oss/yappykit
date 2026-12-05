import { describe, it, expect } from 'vitest';
import {
  PLACEHOLDER_FORMATS,
  PLACEHOLDER_PRESETS,
  checkPlaceholderSize,
  placeholderFontSize,
  placeholderLabel,
  placeholderName,
  placeholderSvg,
} from './placeholder';

const spec = { w: 640, h: 480, background: '#cccccc', color: '#333333', text: '' };

describe('placeholderLabel', () => {
  it('says the size when nothing is typed', () => {
    expect(placeholderLabel(spec)).toBe('640 × 480');
    expect(placeholderLabel({ ...spec, text: '  Hero image ' })).toBe('Hero image');
  });
});

describe('checkPlaceholderSize', () => {
  it('accepts whole sizes from 1 to 8192 and up to 40 million pixels', () => {
    expect(checkPlaceholderSize(1, 1)).toBeNull();
    expect(checkPlaceholderSize(8192, 4096)).toBeNull();
    expect(checkPlaceholderSize(0, 10)).toMatch(/at least 1/);
    expect(checkPlaceholderSize(10.5, 10)).toMatch(/whole/);
    expect(checkPlaceholderSize(9000, 10)).toMatch(/8,192/);
    expect(checkPlaceholderSize(8192, 8192)).toMatch(/40 million/);
  });
});

describe('placeholderFontSize', () => {
  it('scales with the image and shrinks for a long label', () => {
    expect(placeholderFontSize(640, 480, '640 × 480')).toBeGreaterThan(placeholderFontSize(320, 240, '320 × 240'));
    expect(placeholderFontSize(640, 480, 'a much longer label here')).toBeLessThan(placeholderFontSize(640, 480, 'short'));
  });

  it('fits the label across the width and inside the height', () => {
    const f = placeholderFontSize(728, 90, '728 × 90');
    expect(f).toBeLessThanOrEqual(90 * 0.5);
    expect(f * 0.6 * '728 × 90'.length).toBeLessThanOrEqual(728 * 0.9);
  });

  it('never goes below one pixel', () => {
    expect(placeholderFontSize(1, 1, 'x')).toBe(1);
  });
});

describe('placeholderSvg', () => {
  it('draws the background and the centred label at the image size', () => {
    const svg = placeholderSvg(spec);
    expect(svg).toContain('width="640" height="480" viewBox="0 0 640 480"');
    expect(svg).toContain('<rect width="100%" height="100%" fill="#cccccc"/>');
    expect(svg).toContain('text-anchor="middle"');
    expect(svg).toContain('fill="#333333"');
    expect(svg).toContain('>640 × 480</text>');
  });

  it('escapes the label and the colours', () => {
    const svg = placeholderSvg({ ...spec, text: '<b>&', background: '"><x' });
    expect(svg).toContain('&lt;b&gt;&amp;');
    expect(svg).not.toContain('"><x');
  });
});

describe('formats, names and presets', () => {
  it('offers PNG, JPEG, WebP and SVG', () => {
    expect(PLACEHOLDER_FORMATS.map((f) => f.ext)).toEqual(['png', 'jpg', 'webp', 'svg']);
  });

  it('names the file after the size', () => {
    expect(placeholderName(300, 150, 'png')).toBe('placeholder-300x150.png');
  });

  it('has presets with real sizes, each unique', () => {
    expect(PLACEHOLDER_PRESETS.find((p) => p.label.startsWith('Social card'))).toMatchObject({ w: 1200, h: 630 });
    expect(new Set(PLACEHOLDER_PRESETS.map((p) => `${p.w}x${p.h}`)).size).toBe(PLACEHOLDER_PRESETS.length);
  });
});
