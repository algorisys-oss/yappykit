import { describe, it, expect } from 'vitest';
import { removeWhite, inkBounds, signDate, WHITE_THRESHOLD } from './signature';

const px = (...rgba: number[][]) => new Uint8ClampedArray(rgba.flat());

describe('removeWhite', () => {
  it('makes paper-white pixels transparent and leaves ink alone', () => {
    const data = px([255, 255, 255, 255], [250, 248, 245, 255], [20, 30, 120, 255], [180, 180, 180, 255]);
    const cleared = removeWhite(data, WHITE_THRESHOLD);
    expect(cleared).toBe(2);
    expect([data[3], data[7], data[11], data[15]]).toEqual([0, 0, 255, 255]);
    // The colour of the ink is not touched.
    expect([data[8], data[9], data[10]]).toEqual([20, 30, 120]);
  });

  it('treats a pixel as paper only when all three channels are light', () => {
    // Bright yellow is light in red and green but not blue: it is a colour, not paper.
    const data = px([255, 255, 40, 255]);
    expect(removeWhite(data, WHITE_THRESHOLD)).toBe(0);
    expect(data[3]).toBe(255);
  });
});

describe('inkBounds', () => {
  it('finds the box around everything that is not transparent', () => {
    // A 4 x 3 image with ink at (1,1) and (2,2).
    const data = new Uint8ClampedArray(4 * 3 * 4);
    data[(1 * 4 + 1) * 4 + 3] = 255;
    data[(2 * 4 + 2) * 4 + 3] = 255;
    expect(inkBounds(data, 4, 3)).toEqual({ x: 1, y: 1, w: 2, h: 2 });
  });

  it('returns null for an empty pad', () => {
    expect(inkBounds(new Uint8ClampedArray(16), 2, 2)).toBeNull();
  });
});

describe('signDate', () => {
  it('writes the day in words, so no reader takes 05/12 for May', () => {
    expect(signDate(new Date(2026, 11, 5))).toBe('5 December 2026');
  });
});
