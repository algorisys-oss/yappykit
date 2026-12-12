import { describe, expect, it } from 'vitest';
import { asciiCanvasSize, ASCII_STYLES } from './ascii-video';

describe('asciiCanvasSize', () => {
  it('sizes the font so the art is about the target width', () => {
    const s = asciiCanvasSize(100, 40, 960, 0.6);
    expect(s.fontPx).toBe(16);
    expect(s.width).toBe(960);
    expect(s.height).toBe(640);
  });
  it('keeps even sides, which video encoders need', () => {
    const s = asciiCanvasSize(77, 31, 960, 0.6);
    expect(s.width % 2).toBe(0);
    expect(s.height % 2).toBe(0);
  });
});

describe('ASCII_STYLES', () => {
  it('pairs each style with an inversion that keeps dense characters on the bright parts of a dark style', () => {
    expect(ASCII_STYLES.find((s) => s.value === 'terminal')!.invert).toBe(true);
    expect(ASCII_STYLES.find((s) => s.value === 'paper')!.invert).toBe(false);
  });
});
