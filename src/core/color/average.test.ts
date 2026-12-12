import { describe, expect, it } from 'vitest';
import { averageColor, quadrantColors, placeholderCss } from './average';

const img = (w: number, h: number, f: (x: number, y: number) => [number, number, number, number]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4);
  return { width: w, height: h, data };
};

describe('averageColor', () => {
  it('is the mean of the visible pixels', () => {
    expect(averageColor(img(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 255])))).toEqual({ r: 128, g: 0, b: 128 });
  });

  it('ignores fully transparent pixels and weights the rest by opacity', () => {
    expect(averageColor(img(2, 1, (x) => (x === 0 ? [255, 255, 255, 0] : [10, 20, 30, 255])))).toEqual({ r: 10, g: 20, b: 30 });
  });

  it('is null for a fully transparent image', () => {
    expect(averageColor(img(2, 2, () => [0, 0, 0, 0]))).toBeNull();
  });
});

describe('quadrantColors and placeholderCss', () => {
  const four = img(4, 4, (x, y) => (y < 2 ? (x < 2 ? [255, 0, 0, 255] : [0, 255, 0, 255]) : x < 2 ? [0, 0, 255, 255] : [255, 255, 255, 255]));
  it('averages each quarter', () => {
    expect(quadrantColors(four)).toEqual([{ r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }, { r: 0, g: 0, b: 255 }, { r: 255, g: 255, b: 255 }]);
  });
  it('writes a placeholder background from the average and the quarters', () => {
    const css = placeholderCss({ r: 128, g: 128, b: 128 }, quadrantColors(four)!);
    expect(css).toContain('background-color: #808080;');
    expect(css).toContain('linear-gradient(to right, #ff0000, #00ff00) top / 100% 50% no-repeat');
    expect(css).toContain('linear-gradient(to right, #0000ff, #ffffff) bottom / 100% 50% no-repeat');
  });
});
