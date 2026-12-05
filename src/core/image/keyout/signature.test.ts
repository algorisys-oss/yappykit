import { describe, expect, it } from 'vitest';
import type { Raster } from '../pixels/raster';
import { extractSignature, INK } from './signature';

type RGB = [number, number, number];
function paint(w: number, h: number, at: (x: number, y: number) => RGB): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) data.set([...at(x, y), 255], (y * w + x) * 4);
  return { width: w, height: h, data };
}
const px = (r: Raster, x: number, y: number) => [...r.data.subarray((y * r.width + x) * 4, (y * r.width + x) * 4 + 4)];

// Paper lit from the left: 240 bright on the left, 140 on the right, darker
// than the ink is light. A blue stroke across the middle rows 18 to 21.
const ink: RGB = [30, 40, 120];
const scan = paint(120, 40, (x, y) => {
  const paper = Math.round(240 - (100 * x) / 119);
  if (y >= 18 && y <= 21 && x >= 10 && x <= 109) return ink.map((c) => Math.round((c * paper) / 240)) as RGB;
  return [paper, paper, paper - 5];
});

describe('extractSignature', () => {
  it('keeps the ink and clears the paper, however the light falls', () => {
    const out = extractSignature(scan, { ink: 'keep', sensitivity: 'normal', crop: false });
    expect(px(out.raster, 5, 5)[3]).toBe(0);
    expect(px(out.raster, 115, 5)[3]).toBe(0);
    expect(px(out.raster, 20, 19)[3]).toBe(255);
    expect(px(out.raster, 100, 19)[3]).toBe(255);
  });

  it('recolours the ink when asked', () => {
    const black = extractSignature(scan, { ink: 'black', sensitivity: 'normal', crop: false }).raster;
    expect(px(black, 50, 19).slice(0, 3)).toEqual([...INK.black]);
    const blue = extractSignature(scan, { ink: 'blue', sensitivity: 'normal', crop: false }).raster;
    expect(px(blue, 50, 19).slice(0, 3)).toEqual([...INK.blue]);
  });

  it('crops to the ink with a small margin', () => {
    const out = extractSignature(scan, { ink: 'black', sensitivity: 'normal', crop: true });
    expect(out.box.x).toBeLessThanOrEqual(10);
    expect(out.box.x).toBeGreaterThan(0);
    expect(out.box.y).toBeLessThanOrEqual(18);
    expect(out.box.y + out.box.h).toBeGreaterThanOrEqual(22);
    expect(out.raster.width).toBe(out.box.w);
    expect(out.raster.height).toBe(out.box.h);
    expect(out.raster.width).toBeLessThan(120);
  });

  it('says so when there is no ink to find', () => {
    const blank = paint(30, 30, () => [235, 235, 230]);
    expect(extractSignature(blank, { ink: 'keep', sensitivity: 'normal', crop: true }).inked).toBe(0);
  });
});
