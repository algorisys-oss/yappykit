import { describe, expect, it } from 'vitest';
import { CORNER_PRESETS, cornerRadius, roundedPlan } from './corners';

describe('cornerRadius', () => {
  it('scales with the short side', () => {
    const app = CORNER_PRESETS.find((p) => p.id === 'app')!;
    expect(cornerRadius(64, 48, app.fraction)).toBe(11);
    expect(cornerRadius(1024, 1024, app.fraction)).toBe(230);
  });
  it('makes a pill out of half the short side, and never more', () => {
    expect(cornerRadius(64, 48, 0.5)).toBe(24);
    expect(cornerRadius(64, 48, 0.9)).toBe(24);
    expect(cornerRadius(64, 48, 0)).toBe(0);
  });
});

describe('roundedPlan', () => {
  it('keeps the size and clips to a rounded rectangle', () => {
    expect(roundedPlan(64, 48, 11)).toEqual({
      width: 64,
      height: 48,
      clip: { kind: 'round', radius: 11 },
      layers: [{ image: 0, dest: { x: 0, y: 0, w: 64, h: 48 } }],
    });
  });
  it('clamps a radius past half the short side', () => {
    expect(roundedPlan(64, 48, 100).clip).toEqual({ kind: 'round', radius: 24 });
  });
});
