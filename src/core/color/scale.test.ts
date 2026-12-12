import { describe, expect, it } from 'vitest';
import { colorScale, SCALE_STEPS, scaleCss, scaleTailwind, scaleJson, tones } from './scale';
import { hexToOklch } from './oklab';

describe('colorScale', () => {
  const s = colorScale('#3b82f6');

  it('has eleven steps from 50 to 950, light to dark', () => {
    expect(s.map((x) => x.step)).toEqual([...SCALE_STEPS]);
    const ls = s.map((x) => hexToOklch(x.hex).l);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1]!);
  });

  it('puts the colour itself, unchanged, at the step nearest its lightness', () => {
    const base = s.find((x) => x.isBase)!;
    expect(base.hex).toBe('#3b82f6');
    expect(s.filter((x) => x.isBase)).toHaveLength(1);
    expect([400, 500, 600]).toContain(base.step);
  });

  it('labels each swatch with the text colour that reads on it', () => {
    expect(s[0]!.text).toBe('black');
    expect(s[10]!.text).toBe('white');
    for (const x of s) expect(Math.max(x.onWhite, x.onBlack)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps a grey grey', () => {
    for (const x of colorScale('#808080')) expect(hexToOklch(x.hex).c).toBeLessThan(0.01);
  });
});

describe('exports', () => {
  const s = colorScale('#3b82f6');
  it('writes CSS variables, a Tailwind colour and JSON', () => {
    expect(scaleCss(s, 'Brand Blue')).toMatch(/^:root \{\n  --brand-blue-50: #[0-9a-f]{6};/);
    expect(scaleCss(s, 'Brand Blue')).toContain('--brand-blue-950:');
    expect(scaleTailwind(s, 'brand')).toMatch(/^brand: \{\n  50: '#[0-9a-f]{6}',/);
    expect(JSON.parse(scaleJson(s, 'brand')).brand['500']).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('tones', () => {
  it('moves toward grey at the same lightness', () => {
    const t = tones('#3b82f6');
    expect(t.map((x) => x.pct)).toEqual([20, 40, 60, 80]);
    const c = t.map((x) => hexToOklch(x.hex).c);
    for (let i = 1; i < c.length; i++) expect(c[i]).toBeLessThan(c[i - 1]!);
    for (const x of t) expect(hexToOklch(x.hex).l).toBeCloseTo(hexToOklch('#3b82f6').l, 1);
  });
});
