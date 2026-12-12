import { describe, expect, it } from 'vitest';
import { dither, DITHER_PALETTES, pixelSort, fisheye } from './effects-art';
import type { Raster } from './raster';

const solid = (w: number, h: number, rgb: [number, number, number]): Raster => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([...rgb, 255], i * 4);
  return { width: w, height: h, data };
};
const colours = (r: Raster) => new Set(Array.from({ length: r.width * r.height }, (_, i) => `${r.data[i * 4]},${r.data[i * 4 + 1]},${r.data[i * 4 + 2]}`));

describe('dither', () => {
  it('uses only the palette, and turns mid grey into about half black, half white', () => {
    const out = dither(solid(40, 40, [128, 128, 128]), { palette: 'bw', method: 'floyd', dot: 1 });
    expect([...colours(out)].sort()).toEqual(['0,0,0', '255,255,255']);
    let white = 0;
    for (let i = 0; i < 1600; i++) if (out.data[i * 4] === 255) white++;
    expect(white / 1600).toBeGreaterThan(0.4);
    expect(white / 1600).toBeLessThan(0.6);
  });

  it('every method and palette stays inside its palette', () => {
    const img = solid(16, 16, [200, 90, 40]);
    for (const method of ['floyd', 'atkinson', 'ordered'] as const) {
      for (const palette of Object.keys(DITHER_PALETTES) as (keyof typeof DITHER_PALETTES)[]) {
        const allowed = new Set(DITHER_PALETTES[palette].map((c) => c.join(',')));
        for (const c of colours(dither(img, { palette, method, dot: 1 }))) expect(allowed).toContain(c);
      }
    }
  });

  it('draws in blocks of the dot size, so the preview and the full image look alike', () => {
    const out = dither(solid(8, 8, [128, 128, 128]), { palette: 'bw', method: 'ordered', dot: 2 });
    for (let y = 0; y < 8; y += 2)
      for (let x = 0; x < 8; x += 2) {
        const k = (y * 8 + x) * 4;
        expect(out.data[k + 4]).toBe(out.data[k]);
        expect(out.data[k + 32]).toBe(out.data[k]);
      }
  });

  it('keeps transparency', () => {
    const img = solid(4, 4, [128, 128, 128]);
    img.data[3] = 0;
    expect(dither(img, { palette: 'bw', method: 'floyd', dot: 1 }).data[3]).toBe(0);
  });
});

describe('pixelSort', () => {
  it('sorts a run of in-range pixels by brightness and leaves the rest where they were', () => {
    const vals = [250, 120, 60, 200, 90, 10];
    const img: Raster = { width: 6, height: 1, data: new Uint8ClampedArray(vals.flatMap((v) => [v, v, v, 255])) };
    const out = pixelSort(img, { by: 'brightness', axis: 'rows', low: 50, high: 210 });
    expect(Array.from({ length: 6 }, (_, i) => out.data[i * 4])).toEqual([250, 60, 90, 120, 200, 10]);
  });

  it('only rearranges pixels: the same set of colours comes out', () => {
    const img: Raster = { width: 3, height: 3, data: new Uint8ClampedArray(Array.from({ length: 36 }, (_, i) => (i * 37) % 256)) };
    for (let i = 3; i < 36; i += 4) img.data[i] = 255;
    const out = pixelSort(img, { by: 'hue', axis: 'columns', low: 0, high: 255 });
    const key = (r: Raster) => Array.from({ length: 9 }, (_, i) => Array.from(r.data.slice(i * 4, i * 4 + 4)).join(',')).sort();
    expect(key(out)).toEqual(key(img));
  });
});

describe('fisheye', () => {
  const gradient = (): Raster => {
    const w = 41;
    const data = new Uint8ClampedArray(w * w * 4);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) data.set([x * 6, y * 6, 0, 255], (y * w + x) * 4);
    return { width: w, height: w, data };
  };

  it('changes nothing at strength 0', () => {
    const g = gradient();
    expect(Array.from(fisheye(g, 0).data)).toEqual(Array.from(g.data));
  });

  it('keeps the centre and magnifies around it when bulging', () => {
    const g = gradient();
    const out = fisheye(g, 0.6);
    const at = (r: Raster, x: number, y: number) => r.data[(y * 41 + x) * 4]!;
    expect(at(out, 20, 20)).toBe(at(g, 20, 20));
    // Ten pixels right of centre now shows what was closer to the centre.
    expect(at(out, 30, 20)).toBeLessThan(at(g, 30, 20));
    expect(at(out, 30, 20)).toBeGreaterThan(at(g, 20, 20));
  });

  it('leaves the corners outside the lens untouched', () => {
    const g = gradient();
    expect(fisheye(g, 0.8).data.slice(0, 4)).toEqual(g.data.slice(0, 4));
  });
});
