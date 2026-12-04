import { describe, it, expect } from 'vitest';
import { BRUTAL_PRESETS, brutalRules, brutalTextContrast, type BrutalSpec } from './brutalism';

const spec = (o: Partial<BrutalSpec> = {}): BrutalSpec => ({
  fill: '#ffde59',
  ink: '#111111',
  border: 3,
  offset: 6,
  radius: 0,
  motion: 'press',
  ...o,
});

describe('brutalRules', () => {
  it('draws a thick border and a hard shadow with no blur in the ink colour', () => {
    const r = brutalRules(spec());
    expect(r.base).toContain('border: 3px solid #111111');
    expect(r.base).toContain('box-shadow: 6px 6px 0 0 #111111');
    expect(r.base).toContain('background: #ffde59');
    expect(r.base).toContain('color: #111111');
  });

  it('presses halfway into the shadow on hover and all the way on click', () => {
    const r = brutalRules(spec());
    expect(r.hover).toEqual(['transform: translate(3px, 3px)', 'box-shadow: 3px 3px 0 0 #111111']);
    expect(r.active).toEqual(['transform: translate(6px, 6px)', 'box-shadow: none']);
  });

  it('lifts away from the shadow when asked', () => {
    expect(brutalRules(spec({ motion: 'lift' })).hover).toEqual([
      'transform: translate(-2px, -2px)',
      'box-shadow: 8px 8px 0 0 #111111',
    ]);
  });

  it('has no hover or transition when motion is off, but keeps a focus ring', () => {
    const r = brutalRules(spec({ motion: 'none' }));
    expect(r.hover).toEqual([]);
    expect(r.base.some((d) => d.startsWith('transition'))).toBe(false);
    expect(r.focusVisible).toEqual(['outline: 3px solid #111111', 'outline-offset: 4px']);
  });
});

describe('brutalTextContrast', () => {
  it('is the ink against the fill', () => {
    expect(brutalTextContrast(spec({ fill: '#ffffff', ink: '#000000' }))).toBeCloseTo(21, 5);
  });
});

describe('BRUTAL_PRESETS', () => {
  it('have unique names and pass AA for body text', () => {
    expect(new Set(BRUTAL_PRESETS.map((p) => p.name)).size).toBe(BRUTAL_PRESETS.length);
    for (const p of BRUTAL_PRESETS) expect(brutalTextContrast(p.spec)!).toBeGreaterThanOrEqual(4.5);
  });
});
