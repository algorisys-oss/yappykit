import { describe, it, expect } from 'vitest';
import { contrastOf } from './colour';
import { NEU_PRESETS, neuDeclarations, neuEdgeContrast, neuShades, visibleBorder, type NeuSpec } from './neumorphism';

const spec = (o: Partial<NeuSpec> = {}): NeuSpec => ({
  base: '#e0e5ec',
  distance: 10,
  blur: 20,
  intensity: 15,
  shape: 'flat',
  radius: 24,
  border: false,
  ...o,
});

describe('neuShades', () => {
  it('lightens and darkens the base by the intensity', () => {
    expect(neuShades('#808080', 50)).toEqual({ light: '#c0c0c0', dark: '#404040' });
  });
});

describe('neuDeclarations', () => {
  it('raises a flat shape with a dark shadow down-right and a light one up-left', () => {
    expect(neuDeclarations(spec({ base: '#808080', intensity: 50 }))).toEqual([
      'border-radius: 24px',
      'background: #808080',
      'box-shadow: 10px 10px 20px #404040, -10px -10px 20px #c0c0c0',
    ]);
  });

  it('presses a shape in with inset shadows', () => {
    expect(neuDeclarations(spec({ base: '#808080', intensity: 50, shape: 'pressed' }))[2]).toBe(
      'box-shadow: inset 10px 10px 20px #404040, inset -10px -10px 20px #c0c0c0',
    );
  });

  it('curves a convex shape with a gradient lit from the top left', () => {
    expect(neuDeclarations(spec({ base: '#808080', intensity: 50, shape: 'convex' }))[1]).toBe(
      'background: linear-gradient(145deg, #a0a0a0, #606060)',
    );
  });

  it('adds a border that passes 3:1 when asked', () => {
    const decls = neuDeclarations(spec({ border: true }));
    expect(decls).toContain(`border: 1px solid ${visibleBorder('#e0e5ec')}`);
  });
});

describe('neuEdgeContrast', () => {
  it('measures the darkest shadow against the surface, and it fails 3:1 at usual settings', () => {
    const r = neuEdgeContrast(spec());
    expect(r).not.toBeNull();
    expect(r!).toBeLessThan(3);
  });
});

describe('visibleBorder', () => {
  it('finds a colour of the same hue at 3:1 or better against the surface', () => {
    for (const base of ['#e0e5ec', '#2b2f36', '#ffd6e0', '#808080']) {
      expect(contrastOf(visibleBorder(base), base)!).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('NEU_PRESETS', () => {
  it('have unique names', () => {
    expect(new Set(NEU_PRESETS.map((p) => p.name)).size).toBe(NEU_PRESETS.length);
  });
});
