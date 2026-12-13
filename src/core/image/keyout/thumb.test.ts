import { describe, expect, it } from 'vitest';
import { cleanThumb } from './thumb';
import type { Raster } from '../pixels/raster';

/** A thumb print photographed on paper: blue ridges (and optionally a solid over-inked core), shaded paper, noise. */
function print(w: number, h: number, opts: { solidCore?: boolean; cx?: number; fill?: number } = {}) {
  const cx = opts.cx ?? w / 2, cy = h / 2, rx = w * (opts.fill ?? 0.44) / 2, ry = h * 0.3 * (opts.fill ? opts.fill / 0.44 : 1);
  const radius = (x: number, y: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
  const inBlob = (x: number, y: number) => radius(x, y) < 1;
  const ridge = (x: number, y: number) => (opts.solidCore && radius(x, y) < 0.45) || Math.sin(radius(x, y) * 2 * Math.PI * 9) > 0;
  const data = new Uint8ClampedArray(w * h * 4);
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 16;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const shade = 235 - (x / w) * 60 - (y / h) * 20;
    let c = [shade, shade * 0.98, shade * 0.93];
    if (inBlob(x, y)) c = ridge(x, y) ? [40, 60, 150] : [shade * 0.75, shade * 0.78, shade * 0.9];
    const i = (y * w + x) * 4;
    data[i] = c[0]! + noise(); data[i + 1] = c[1]! + noise(); data[i + 2] = c[2]! + noise(); data[i + 3] = 255;
  }
  return { raster: { width: w, height: h, data } as Raster, inBlob, ridge, radius };
}

const lum = (r: Raster, x: number, y: number) => {
  const i = (y * r.width + x) * 4;
  return 0.299 * r.data[i]! + 0.587 * r.data[i + 1]! + 0.114 * r.data[i + 2]!;
};

describe('cleanThumb', () => {
  it('keeps an over-inked core dark, where a signature threshold would hollow it out', () => {
    const { raster, radius } = print(600, 600, { solidCore: true });
    const out = cleanThumb(raster, { ink: 'keep', crop: false }).raster;
    let core = 0, dark = 0;
    for (let y = 0; y < 600; y += 3) for (let x = 0; x < 600; x += 3) {
      if (radius(x, y) >= 0.4) continue;
      core++;
      if (lum(out, x, y) < 120) dark++;
    }
    expect(dark / core).toBeGreaterThan(0.95);
  });

  it('keeps the core when the photo is cropped tight, the print filling most of the frame', () => {
    const { raster, radius } = print(600, 600, { solidCore: true, fill: 0.8 });
    const out = cleanThumb(raster, { ink: 'keep', crop: false }).raster;
    let core = 0, dark = 0;
    for (let y = 0; y < 600; y += 3) for (let x = 0; x < 600; x += 3) {
      if (radius(x, y) >= 0.4) continue;
      core++;
      if (lum(out, x, y) < 120) dark++;
    }
    expect(dark / core).toBeGreaterThan(0.95);
  });

  it('keeps the ridges apart: valleys stay clearly lighter than ridges', () => {
    const { raster, inBlob, ridge } = print(600, 600);
    const out = cleanThumb(raster, { ink: 'keep', crop: false }).raster;
    let r = 0, rn = 0, v = 0, vn = 0;
    for (let y = 0; y < 600; y += 2) for (let x = 0; x < 600; x += 2) {
      if (!inBlob(x, y)) continue;
      if (ridge(x, y)) { r += lum(out, x, y); rn++; } else { v += lum(out, x, y); vn++; }
    }
    expect(v / vn - r / rn).toBeGreaterThan(90);
  });

  it('makes shaded paper white, in the bright corner and the dark one', () => {
    const { raster } = print(600, 600);
    const out = cleanThumb(raster, { ink: 'keep', crop: false }).raster;
    expect(lum(out, 10, 10)).toBeGreaterThan(245);
    expect(lum(out, 590, 590)).toBeGreaterThan(245);
    expect(out.data[(10 * 600 + 10) * 4 + 3]).toBe(255);
  });

  it('crops to the print, with a little room, wherever it sits', () => {
    const { raster } = print(800, 600, { cx: 260 });
    const { box, inked } = cleanThumb(raster, { ink: 'keep', crop: true });
    expect(inked).toBeGreaterThan(0);
    // The blob spans x 84..436 and y 120..480.
    expect(box.x).toBeGreaterThan(50);
    expect(box.x).toBeLessThan(84);
    expect(box.x + box.w).toBeGreaterThan(436);
    expect(box.x + box.w).toBeLessThan(480);
    expect(box.y).toBeLessThan(120);
    expect(box.y + box.h).toBeGreaterThan(480);
  });

  it('turns the ink grey when asked, keeping its tone', () => {
    const { raster } = print(300, 300, { solidCore: true });
    const out = cleanThumb(raster, { ink: 'black', crop: false }).raster;
    const i = (150 * 300 + 150) * 4;
    expect(out.data[i]).toBe(out.data[i + 1]);
    expect(out.data[i + 1]).toBe(out.data[i + 2]);
    expect(out.data[i]!).toBeLessThan(120);
  });

  it('finds nothing on blank paper', () => {
    const data = new Uint8ClampedArray(200 * 200 * 4);
    for (let i = 0; i < data.length; i += 4) { data[i] = 220 - (i % 800) / 40; data[i + 1] = 218; data[i + 2] = 210; data[i + 3] = 255; }
    expect(cleanThumb({ width: 200, height: 200, data }, { ink: 'keep', crop: true }).inked).toBe(0);
  });
});
