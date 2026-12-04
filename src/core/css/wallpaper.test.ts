import { describe, expect, it } from 'vitest';
import { WALLPAPER_SIZES, addGrain, checkSize, previewSize } from './wallpaper';

describe('checkSize', () => {
  it('accepts every preset', () => {
    for (const s of WALLPAPER_SIZES) expect(() => checkSize(s.w, s.h)).not.toThrow();
  });

  it('refuses sizes a browser canvas cannot hold, and says what it can', () => {
    expect(() => checkSize(0, 100)).toThrow(/at least 16/);
    expect(() => checkSize(100.5, 100)).toThrow(/whole number/);
    expect(() => checkSize(9000, 100)).toThrow(/8,192/);
    expect(() => checkSize(8192, 8192)).toThrow(/40 million/);
  });
});

describe('previewSize', () => {
  it('scales down to fit the preview, keeping the shape', () => {
    expect(previewSize(3840, 2160, 480)).toEqual({ w: 480, h: 270 });
    expect(previewSize(1170, 2532, 480)).toEqual({ w: 222, h: 480 });
    expect(previewSize(300, 200, 480)).toEqual({ w: 300, h: 200 });
  });
});

describe('addGrain', () => {
  const grey = () => new Uint8ClampedArray(Array.from({ length: 400 }, (_, i) => (i % 4 === 3 ? 255 : 128)));

  it('changes nothing at zero', () => {
    const px = grey();
    addGrain(px, 0, 'seed');
    expect([...px]).toEqual([...grey()]);
  });

  it('moves each pixel by the same amount in every channel, so the grain has no colour', () => {
    const px = grey();
    addGrain(px, 50, 'seed');
    let moved = 0;
    for (let i = 0; i < px.length; i += 4) {
      expect(px[i]).toBe(px[i + 1]);
      expect(px[i]).toBe(px[i + 2]);
      expect(px[i + 3]).toBe(255);
      if (px[i] !== 128) moved++;
      expect(Math.abs(px[i]! - 128)).toBeLessThanOrEqual(20);
    }
    expect(moved).toBeGreaterThan(50);
  });

  it('is the same grain for the same seed, so the same settings give the same file', () => {
    const a = grey();
    const b = grey();
    addGrain(a, 80, 'x');
    addGrain(b, 80, 'x');
    expect([...a]).toEqual([...b]);
  });
});
