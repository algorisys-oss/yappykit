import { describe, it, expect } from 'vitest';
import { layoutCaption, linePositions, outlineWidth, sizeLimits, MEME_FONT } from './caption';

/** A stand-in for canvas measureText: every character is 0.6 of the font size wide. */
const measure = (text: string, size: number) => text.length * size * 0.6;

describe('layoutCaption', () => {
  it('keeps short text on one line at the largest size', () => {
    expect(layoutCaption('HELLO', 600, measure, { max: 60, min: 12, maxLines: 2 })).toEqual({ lines: ['HELLO'], size: 60 });
  });

  it('shrinks the text until the line fits the width', () => {
    // 20 characters at 0.6 em: fits 300 px at size 25 (20 * 25 * 0.6 = 300), not at 26.
    const r = layoutCaption('ABCDEFGHIJKLMNOPQRST', 300, measure, { max: 60, min: 12, maxLines: 1 });
    expect(r).toEqual({ lines: ['ABCDEFGHIJKLMNOPQRST'], size: 25 });
  });

  it('wraps onto a second line before shrinking further, when that allows a bigger size', () => {
    const r = layoutCaption('ONE DOES NOT SIMPLY WALK INTO MORDOR', 300, measure, { max: 40, min: 10, maxLines: 2 });
    expect(r.lines.length).toBe(2);
    for (const l of r.lines) expect(measure(l, r.size)).toBeLessThanOrEqual(300);
    // On one line the 36 characters would need size 13; two lines allow far more.
    expect(r.size).toBeGreaterThan(20);
  });

  it('wraps freely at the smallest size rather than drop words', () => {
    const r = layoutCaption('A B C D E F G H I J', 10, measure, { max: 20, min: 10, maxLines: 2 });
    expect(r.size).toBe(10);
    expect(r.lines.join(' ')).toBe('A B C D E F G H I J');
  });

  it('keeps the line breaks the user typed', () => {
    const r = layoutCaption('TOP\nLINE', 600, measure, { max: 60, min: 12, maxLines: 2 });
    expect(r.lines).toEqual(['TOP', 'LINE']);
  });

  it('gives nothing to draw for empty text', () => {
    expect(layoutCaption('   ', 600, measure, { max: 60, min: 12, maxLines: 2 }).lines).toEqual([]);
  });
});

describe('linePositions', () => {
  it('stacks top text down from the top margin', () => {
    // 3% margin of 500 = 15; line height 1.1 em.
    expect(linePositions(2, 40, 500, 'top')).toEqual([15, 59]);
  });

  it('stacks bottom text up from the bottom margin', () => {
    expect(linePositions(2, 40, 500, 'bottom')).toEqual([500 - 15 - 88, 500 - 15 - 44]);
  });
});

describe('sizes', () => {
  it('scales the font limits with the image height', () => {
    expect(sizeLimits(600)).toEqual({ max: 75, min: 12 });
    expect(sizeLimits(48)).toEqual({ max: 10, min: 8 });
  });

  it('gives the outline about an eighth of the font size, at least 1 px', () => {
    expect(outlineWidth(64)).toBe(8);
    expect(outlineWidth(4)).toBe(1);
  });

  it('names Impact first and ends on a generic family that always exists', () => {
    expect(MEME_FONT.startsWith('Impact')).toBe(true);
    expect(MEME_FONT.endsWith('sans-serif')).toBe(true);
  });
});
