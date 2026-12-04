import { describe, it, expect } from 'vitest';
import { CHARSETS, gridSize, charFor, brightness, toAscii, MAX_COLUMNS, MIN_COLUMNS } from './ascii';

describe('brightness', () => {
  it('weighs green most, as the eye does', () => {
    expect(brightness(0, 255, 0, 255, 255)).toBeGreaterThan(brightness(255, 0, 0, 255, 255));
    expect(brightness(255, 0, 0, 255, 255)).toBeGreaterThan(brightness(0, 0, 255, 255, 255));
  });

  it('treats a transparent pixel as the background behind it', () => {
    expect(brightness(0, 0, 0, 0, 255)).toBe(255);
    expect(brightness(255, 255, 255, 0, 0)).toBe(0);
  });
});

describe('charFor', () => {
  const ramp = CHARSETS.classic.ramp; // light to dark: ' ' first, '@' last

  it('draws white paper as a space and black ink as the densest character', () => {
    expect(charFor(255, ramp, false)).toBe(' ');
    expect(charFor(0, ramp, false)).toBe('@');
  });

  it('flips for light text on a dark background', () => {
    expect(charFor(255, ramp, true)).toBe('@');
    expect(charFor(0, ramp, true)).toBe(' ');
  });

  it('spreads the middle evenly across the ramp', () => {
    // 10 characters: mid grey 128 sits on index round((1 - 128/255) * 9) = 4.
    expect(ramp).toHaveLength(10);
    expect(charFor(128, ramp, false)).toBe(ramp[4]);
  });
});

describe('gridSize', () => {
  it('halves the rows, because a character cell is about twice as tall as wide', () => {
    expect(gridSize(64, 48, 80)).toEqual({ cols: 80, rows: 30 });
    expect(gridSize(1000, 1000, 100)).toEqual({ cols: 100, rows: 50 });
  });

  it('clamps the width to the supported range and keeps at least one row', () => {
    expect(gridSize(100, 100, 5000).cols).toBe(MAX_COLUMNS);
    expect(gridSize(100, 100, 1).cols).toBe(MIN_COLUMNS);
    expect(gridSize(1000, 1, 40).rows).toBe(1);
  });
});

describe('toAscii', () => {
  it('maps each pixel to one character, one line per row', () => {
    // 3 by 2: white, grey, black / black, grey, white.
    const px = (v: number) => [v, v, v, 255];
    const data = new Uint8ClampedArray([...px(255), ...px(128), ...px(0), ...px(0), ...px(128), ...px(255)]);
    const text = toAscii({ data, width: 3, height: 2 }, { charset: 'classic', invert: false });
    const ramp = CHARSETS.classic.ramp;
    expect(text).toBe(` ${ramp[4]}@\n@${ramp[4]}`);
  });

  it('uses the block characters for the Blocks set', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
    expect(toAscii({ data, width: 2, height: 1 }, { charset: 'blocks', invert: false })).toBe('█');
  });

  it('keeps trailing spaces out of each line, so pasted art has no ragged whitespace', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
    expect(toAscii({ data, width: 3, height: 1 }, { charset: 'classic', invert: false })).toBe('@');
  });
});

describe('CHARSETS', () => {
  it('starts every ramp with a space, so blank paper prints as blank', () => {
    for (const set of Object.values(CHARSETS)) expect(set.ramp[0]).toBe(' ');
  });

  it('has no repeated characters in a ramp', () => {
    for (const set of Object.values(CHARSETS)) expect(new Set(set.ramp).size).toBe(set.ramp.length);
  });
});
