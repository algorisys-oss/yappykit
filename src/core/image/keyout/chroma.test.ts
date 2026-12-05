import { describe, expect, it } from 'vitest';
import type { Raster } from '../pixels/raster';
import { chromaKey, detectScreen } from './chroma';

type RGB = [number, number, number];
function paint(w: number, h: number, at: (x: number, y: number) => RGB): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) data.set([...at(x, y), 255], (y * w + x) * 4);
  return { width: w, height: h, data };
}
const px = (r: Raster, x: number) => [...r.data.subarray(x * 4, x * 4 + 4)];

describe('detectScreen', () => {
  it('tells a green screen from a blue one by the border', () => {
    expect(detectScreen(paint(4, 4, () => [40, 180, 60]))).toBe('green');
    expect(detectScreen(paint(4, 4, () => [30, 60, 200]))).toBe('blue');
    expect(detectScreen(paint(4, 4, () => [200, 200, 200]))).toBeNull();
  });
});

describe('chromaKey', () => {
  // Screen green, a skin tone, a green-tinged edge of hair, and a yellow.
  const row = paint(4, 1, (x) => [[40, 190, 60], [220, 170, 140], [90, 140, 80], [240, 230, 20]][x] as RGB);

  it('clears the screen and keeps the subject', () => {
    const out = chromaKey(row, { screen: 'green', strength: 'balanced', spill: false });
    expect(px(out, 0)[3]).toBe(0);
    expect(px(out, 1)).toEqual([220, 170, 140, 255]);
    expect(px(out, 3)[3]).toBe(255);
  });

  it('takes the green cast out of what is kept', () => {
    const out = chromaKey(row, { screen: 'green', strength: 'clean', spill: true });
    const [r, g, b, a] = px(out, 2);
    expect(a).toBeGreaterThan(0);
    expect(g).toBeLessThanOrEqual(Math.max(r!, b!));
    // A yellow is not spill: its green is matched by its red.
    expect(px(out, 3)).toEqual([240, 230, 20, 255]);
  });

  it('keys blue the same way', () => {
    const blue = paint(2, 1, (x) => (x === 0 ? [20, 50, 210] : [220, 170, 140]));
    const out = chromaKey(blue, { screen: 'blue', strength: 'balanced', spill: true });
    expect(px(out, 0)[3]).toBe(0);
    expect(px(out, 1)[3]).toBe(255);
  });

  it('removes more as the strength goes up', () => {
    const edge = paint(1, 1, () => [90, 150, 80]);
    const a = (s: 'clean' | 'balanced' | 'more') => px(chromaKey(edge, { screen: 'green', strength: s, spill: false }), 0)[3]!;
    expect(a('clean')).toBeGreaterThan(a('balanced'));
    expect(a('balanced')).toBeGreaterThan(a('more'));
  });
});
