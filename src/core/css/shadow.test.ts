import { describe, it, expect } from 'vitest';
import { BOX_SHADOW_PRESETS, boxShadowValue, extrude, TEXT_SHADOW_PRESETS, textShadowValue, type ShadowLayer } from './shadow';

const layer = (o: Partial<ShadowLayer>): ShadowLayer => ({ x: 0, y: 0, blur: 0, spread: 0, color: '#000000', opacity: 100, inset: false, ...o });

describe('boxShadowValue', () => {
  it('writes one layer with px units and a bare zero', () => {
    expect(boxShadowValue([layer({ y: 4, blur: 6, spread: -1, opacity: 10 })])).toBe('0 4px 6px -1px rgba(0, 0, 0, 0.1)');
  });

  it('puts inset first and joins layers with commas, top layer first', () => {
    expect(
      boxShadowValue([layer({ x: 2, y: 2, inset: true, opacity: 50 }), layer({ y: 1, blur: 2, color: '#3d5afe' })]),
    ).toBe('inset 2px 2px 0 0 rgba(0, 0, 0, 0.5), 0 1px 2px 0 #3d5afe');
  });

  it('is none with no layers', () => {
    expect(boxShadowValue([])).toBe('none');
  });

  it('refuses a negative blur, which CSS would reject outright', () => {
    expect(boxShadowValue([layer({ blur: -5 })])).toBe('0 0 0 0 #000000');
  });
});

describe('textShadowValue', () => {
  it('has no spread and no inset', () => {
    expect(textShadowValue([layer({ x: 1, y: 2, blur: 3, spread: 9, inset: true, opacity: 40 })])).toBe('1px 2px 3px rgba(0, 0, 0, 0.4)');
  });
});

describe('extrude', () => {
  it('stacks one hard layer per pixel of depth', () => {
    expect(textShadowValue(extrude(3, '#222222'))).toBe('1px 1px 0 #222222, 2px 2px 0 #222222, 3px 3px 0 #222222');
  });
});

describe('presets', () => {
  it('have unique names and at least one layer each', () => {
    for (const list of [BOX_SHADOW_PRESETS, TEXT_SHADOW_PRESETS]) {
      expect(new Set(list.map((p) => p.name)).size).toBe(list.length);
      for (const p of list) expect(p.layers.length).toBeGreaterThan(0);
    }
  });

  it('include an inset box shadow', () => {
    expect(BOX_SHADOW_PRESETS.some((p) => p.layers.some((l) => l.inset))).toBe(true);
  });
});
