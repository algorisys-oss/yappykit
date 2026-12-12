import { describe, expect, it } from 'vitest';
import { mixColors, colorMixCss } from './mixer';
import { hexToOklch } from './oklab';

describe('mixColors', () => {
  it('in sRGB matches CSS color-mix(in srgb): the plain average of the channels', () => {
    expect(mixColors([{ hex: '#ff0000', weight: 1 }, { hex: '#0000ff', weight: 1 }], 'srgb')).toBe('#800080');
    expect(mixColors([{ hex: '#000000', weight: 3 }, { hex: '#ffffff', weight: 1 }], 'srgb')).toBe('#404040');
  });

  it('in OKLab keeps the middle of two saturated colours lighter than sRGB, which goes muddy', () => {
    const pair = [{ hex: '#ff0000', weight: 1 }, { hex: '#00ff00', weight: 1 }];
    expect(mixColors(pair, 'srgb')).toBe('#808000');
    expect(hexToOklch(mixColors(pair, 'oklab')).l).toBeGreaterThan(hexToOklch('#808000').l + 0.1);
  });

  it('matches CSS color-mix(in oklab) for black and white: L 0.5', () => {
    expect(mixColors([{ hex: '#000000', weight: 1 }, { hex: '#ffffff', weight: 1 }], 'oklab')).toBe('#636363');
  });

  it('weights are relative and zero weights are ignored', () => {
    const a = mixColors([{ hex: '#ff0000', weight: 2 }, { hex: '#00ff00', weight: 2 }], 'srgb');
    const b = mixColors([{ hex: '#ff0000', weight: 50 }, { hex: '#00ff00', weight: 50 }, { hex: '#0000ff', weight: 0 }], 'srgb');
    expect(a).toBe(b);
  });

  it('refuses nothing to mix', () => {
    expect(() => mixColors([{ hex: '#ff0000', weight: 0 }], 'srgb')).toThrow(/amount/);
  });
});

describe('colorMixCss', () => {
  it('writes one color-mix for two colours with percentages', () => {
    expect(colorMixCss([{ hex: '#ff0000', weight: 3 }, { hex: '#0000ff', weight: 1 }], 'oklab')).toBe('color-mix(in oklab, #ff0000 75%, #0000ff 25%)');
  });

  it('nests for three colours so each keeps its share', () => {
    expect(colorMixCss([{ hex: '#ff0000', weight: 1 }, { hex: '#00ff00', weight: 1 }, { hex: '#0000ff', weight: 2 }], 'srgb')).toBe(
      'color-mix(in srgb, color-mix(in srgb, #ff0000 50%, #00ff00 50%) 50%, #0000ff 50%)',
    );
  });
});
