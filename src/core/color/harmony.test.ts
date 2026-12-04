import { describe, expect, it } from 'vitest';
import { buildPalette, cssVariables, mix, rotateHue, variableName } from './harmony';
import { toHex } from './palette';

const BLUE = { r: 0x3b, g: 0x82, b: 0xf6 };

describe('mix', () => {
  it('blends in sRGB, the way Sass mix() and color-mix(in srgb) do', () => {
    expect(mix({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }, 0.5)).toEqual({ r: 128, g: 128, b: 128 });
    expect(mix(BLUE, { r: 255, g: 255, b: 255 }, 0)).toEqual(BLUE);
  });
});

describe('rotateHue', () => {
  it('turns red into cyan at 180 degrees and back', () => {
    expect(rotateHue({ r: 255, g: 0, b: 0 }, 180)).toEqual({ r: 0, g: 255, b: 255 });
    expect(rotateHue({ r: 0, g: 255, b: 255 }, -180)).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('keeps a grey grey, since it has no hue to turn', () => {
    expect(rotateHue({ r: 120, g: 120, b: 120 }, 120)).toEqual({ r: 120, g: 120, b: 120 });
  });
});

describe('buildPalette', () => {
  const p = buildPalette({ r: 255, g: 0, b: 0 });

  it('makes four tints and four shades, lightest and darkest last', () => {
    expect(p.tints.map((t) => t.pct)).toEqual([20, 40, 60, 80]);
    expect(toHex(p.tints[0]!.rgb)).toBe('#ff3333');
    expect(toHex(p.tints[3]!.rgb)).toBe('#ffcccc');
    expect(toHex(p.shades[0]!.rgb)).toBe('#cc0000');
    expect(toHex(p.shades[3]!.rgb)).toBe('#330000');
  });

  it('places the harmonies on the colour wheel', () => {
    expect(toHex(p.complementary)).toBe('#00ffff');
    expect(p.analogous.map(toHex)).toEqual(['#ff0080', '#ff8000']);
    expect(p.triadic.map(toHex)).toEqual(['#00ff00', '#0000ff']);
  });
});

describe('cssVariables', () => {
  it('writes every colour as a custom property under one name', () => {
    const css = cssVariables(buildPalette({ r: 255, g: 0, b: 0 }), 'brand');
    expect(css.startsWith(':root {\n  --brand: #ff0000;\n  --brand-tint-20: #ff3333;')).toBe(true);
    expect(css).toContain('  --brand-shade-80: #330000;');
    expect(css).toContain('  --brand-complement: #00ffff;');
    expect(css).toContain('  --brand-analogous-1: #ff0080;');
    expect(css).toContain('  --brand-triadic-2: #0000ff;');
    expect(css.endsWith('\n}')).toBe(true);
  });
});

describe('variableName', () => {
  it('makes a typed name safe to use after --', () => {
    expect(variableName('Brand Blue')).toBe('brand-blue');
    expect(variableName('  --primary ')).toBe('primary');
    expect(variableName('!!!')).toBe('color');
  });
});
