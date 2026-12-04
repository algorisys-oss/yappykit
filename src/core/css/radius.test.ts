import { describe, it, expect } from 'vitest';
import { collapse, RADIUS_PRESETS, radiusValue, type RadiusSpec } from './radius';

const even = (n: number, unit: RadiusSpec['unit'] = 'px'): RadiusSpec => ({
  unit,
  corners: [
    { x: n, y: n },
    { x: n, y: n },
    { x: n, y: n },
    { x: n, y: n },
  ],
});

describe('collapse', () => {
  it('shortens four values the way CSS reads them back', () => {
    expect(collapse(['1', '2', '3', '4'])).toEqual(['1', '2', '3', '4']);
    expect(collapse(['1', '2', '3', '2'])).toEqual(['1', '2', '3']);
    expect(collapse(['1', '2', '1', '2'])).toEqual(['1', '2']);
    expect(collapse(['1', '1', '1', '1'])).toEqual(['1']);
  });

  it('cannot drop the last value when only the first and third match', () => {
    expect(collapse(['1', '2', '1', '3'])).toEqual(['1', '2', '1', '3']);
  });
});

describe('radiusValue', () => {
  it('writes one value when every corner is the same', () => {
    expect(radiusValue(even(12))).toBe('12px');
    expect(radiusValue(even(50, '%'))).toBe('50%');
    expect(radiusValue(even(0))).toBe('0');
  });

  it('writes per-corner values in clockwise order from top left', () => {
    const spec: RadiusSpec = {
      unit: 'px',
      corners: [
        { x: 24, y: 24 },
        { x: 4, y: 4 },
        { x: 24, y: 24 },
        { x: 4, y: 4 },
      ],
    };
    expect(radiusValue(spec)).toBe('24px 4px');
  });

  it('writes the eight-value elliptical form with a slash when any corner is an ellipse', () => {
    const spec: RadiusSpec = {
      unit: '%',
      corners: [
        { x: 30, y: 30 },
        { x: 70, y: 30 },
        { x: 70, y: 70 },
        { x: 30, y: 70 },
      ],
    };
    expect(radiusValue(spec)).toBe('30% 70% 70% 30% / 30% 30% 70% 70%');
  });
});

describe('RADIUS_PRESETS', () => {
  it('have unique names and four corners each', () => {
    expect(new Set(RADIUS_PRESETS.map((p) => p.name)).size).toBe(RADIUS_PRESETS.length);
    for (const p of RADIUS_PRESETS) expect(p.spec.corners).toHaveLength(4);
  });
});
