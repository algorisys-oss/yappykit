import { describe, expect, it } from 'vitest';
import type { Raster } from '../pixels/raster';
import { borderColour, colourDistance, parseHex, removeColour, toHex, STRENGTHS } from './remove';

type RGB = [number, number, number];
/** A w × h raster painted by `at(x, y)`. */
function paint(w: number, h: number, at: (x: number, y: number) => RGB): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = at(x, y);
      data.set([r, g, b, 255], (y * w + x) * 4);
    }
  return { width: w, height: h, data };
}
const alpha = (r: Raster, x: number, y: number) => r.data[(y * r.width + x) * 4 + 3];
const WHITE: RGB = [255, 255, 255];
const RED: RGB = [200, 20, 20];

describe('colourDistance', () => {
  it('is 0 for the same colour and 1 from black to white', () => {
    expect(colourDistance(10, 20, 30, [10, 20, 30])).toBe(0);
    expect(colourDistance(0, 0, 0, WHITE)).toBeCloseTo(1);
  });
});

describe('hex', () => {
  it('reads and writes #rrggbb', () => {
    expect(parseHex('#ff8000')).toEqual([255, 128, 0]);
    expect(parseHex('#f80')).toEqual([255, 136, 0]);
    expect(parseHex('nope')).toBeNull();
    expect(toHex([255, 128, 0])).toBe('#ff8000');
  });
});

describe('borderColour', () => {
  it('finds the colour most of the border shares', () => {
    const r = paint(10, 10, (x, y) => (x === 0 && y < 3 ? RED : x > 3 && x < 7 && y > 3 && y < 7 ? RED : [250, 250, 248]));
    const found = borderColour(r);
    expect(found.colour).toEqual([250, 250, 248]);
    // 36 border pixels, 3 of them red.
    expect(found.share).toBeCloseTo(33 / 36);
  });
});

describe('removeColour', () => {
  // A red square on white, with a white hole in the middle of the square.
  const picture = paint(9, 9, (x, y) => (x === 4 && y === 4 ? WHITE : x >= 2 && x <= 6 && y >= 2 && y <= 6 ? RED : WHITE));

  it('clears the background touching the edges and keeps an enclosed hole', () => {
    const out = removeColour(picture, { key: WHITE, ...STRENGTHS.balanced, connected: true });
    expect(alpha(out.raster, 0, 0)).toBe(0);
    expect(alpha(out.raster, 3, 3)).toBe(255);
    expect(alpha(out.raster, 4, 4)).toBe(255);
    expect(out.cleared).toBe(81 - 25);
  });

  it('clears the colour everywhere when asked', () => {
    const out = removeColour(picture, { key: WHITE, ...STRENGTHS.balanced, connected: false });
    expect(alpha(out.raster, 4, 4)).toBe(0);
    expect(out.cleared).toBe(81 - 24);
  });

  it('takes near matches within the tolerance', () => {
    const off = paint(3, 1, (x) => (x === 0 ? [245, 248, 250] : x === 1 ? [255, 255, 255] : RED));
    expect(alpha(removeColour(off, { key: WHITE, ...STRENGTHS.clean, connected: false }).raster, 0, 0)).toBe(0);
    expect(alpha(removeColour(off, { key: WHITE, ...STRENGTHS.clean, connected: false }).raster, 2, 0)).toBe(255);
  });

  it('fades the edge and takes the background colour out of it', () => {
    // Halfway between white and red: inside the feather band of "remove more".
    const mid: RGB = [228, 138, 138];
    const r = paint(2, 1, (x) => (x === 0 ? WHITE : mid));
    const t = { tolerance: 0.2, feather: 0.4 };
    const out = removeColour(r, { key: WHITE, ...t, connected: false }).raster;
    const a = out.data[7]!;
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(255);
    // Un-mixing the white leaves a redder pixel than the one that came in.
    expect(out.data[5]!).toBeLessThan(138);
  });

  it('keeps a sharp edge when the feather is 0', () => {
    const r = paint(2, 1, (x) => (x === 0 ? WHITE : [228, 138, 138]));
    const out = removeColour(r, { key: WHITE, tolerance: 0.2, feather: 0, connected: false }).raster;
    expect([out.data[3], out.data[7]]).toEqual([0, 255]);
  });
});
