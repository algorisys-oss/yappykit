import { describe, it, expect } from 'vitest';
import { measureInk, isBlank, BLANK_COVERAGE } from './blank';

const W = 200;
const H = 280;

/** An RGBA page of one grey level, with `paint` darkening chosen pixels. */
function page(paper: number, paint?: (x: number, y: number) => number | null): Uint8ClampedArray {
  const px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = paint?.(x, y) ?? paper;
      const i = (y * W + x) * 4;
      px[i] = px[i + 1] = px[i + 2] = v;
      px[i + 3] = 255;
    }
  return px;
}

/** A deterministic scatter, so the test does not depend on Math.random. */
const scatter = (x: number, y: number, oneIn: number) => ((x * 7919 + y * 104729) % 9973) % oneIn === 0;

/** Three lines of "text": short dark strokes two pixels thick, as text is at this size. */
const textLines = (x: number, y: number) =>
  [60, 80, 100].some((top) => y >= top && y < top + 2) && x >= 30 && x < 150 && x % 9 < 6 ? 20 : null;

describe('measureInk', () => {
  it('finds no ink on a white page', () => {
    const m = measureInk(page(255), W, H);
    expect(m.coverage).toBe(0);
    expect(isBlank(m)).toBe(true);
  });

  it('finds a few lines of text and does not call the page blank', () => {
    const m = measureInk(page(255, textLines), W, H);
    expect(m.coverage).toBeGreaterThan(BLANK_COVERAGE * 3);
    expect(isBlank(m)).toBe(false);
  });

  it('measures ink against the paper, so a grey scanned page with text is not blank', () => {
    const m = measureInk(page(205, textLines), W, H);
    expect(isBlank(m)).toBe(false);
  });

  it('calls a grey scanned page with no marks blank', () => {
    expect(isBlank(measureInk(page(205), W, H))).toBe(true);
  });

  it('ignores lone specks of dust, even many of them', () => {
    const speckled = page(240, (x, y) => (scatter(x, y, 150) ? 30 : null));
    const lone = [...speckled].filter((_, i) => i % 4 === 0 && speckled[i]! < 100).length;
    expect(lone).toBeGreaterThan(W * H * BLANK_COVERAGE * 2);
    expect(isBlank(measureInk(speckled, W, H))).toBe(true);
  });

  it('ignores the scanner shadow along the edges of the sheet', () => {
    const shadow = page(240, (x, y) => (x < 4 || y > H - 5 ? 40 : null));
    expect(isBlank(measureInk(shadow, W, H))).toBe(true);
  });

  it('does not call a page blank because it is dark all over', () => {
    const m = measureInk(page(10), W, H);
    expect(isBlank(m)).toBe(false);
  });

  it('ignores faint marks such as show-through from the other side', () => {
    const showThrough = page(250, (x, y) => (textLines(x, y) !== null ? 215 : null));
    expect(isBlank(measureInk(showThrough, W, H))).toBe(true);
  });
});
