import { describe, expect, it } from 'vitest';
import { containIn, fitLabel, paintSheet, sheetPages, type SheetPainter } from './contact';

describe('containIn', () => {
  it('fits the whole picture in the cell, centred, never larger than it is', () => {
    expect(containIn({ width: 64, height: 48 }, { x: 0, y: 0, w: 32, h: 32 })).toEqual({ x: 0, y: 4, w: 32, h: 24 });
    expect(containIn({ width: 48, height: 64 }, { x: 10, y: 10, w: 32, h: 32 })).toEqual({ x: 14, y: 10, w: 24, h: 32 });
    expect(containIn({ width: 10, height: 10 }, { x: 0, y: 0, w: 100, h: 100 })).toEqual({ x: 45, y: 45, w: 10, h: 10 });
  });
});

describe('sheetPages', () => {
  const base = { columns: 3, width: 320, gap: 8, ratio: 1, labels: false };

  it('lays cells in rows with the gap around every cell', () => {
    const [page, ...rest] = sheetPages(5, base, null);
    expect(rest).toHaveLength(0);
    // (320 - 4 × 8) / 3 = 96 a cell.
    expect(page!.cells[0]).toEqual({ x: 8, y: 8, w: 96, h: 96 });
    expect(page!.cells[1]).toEqual({ x: 112, y: 8, w: 96, h: 96 });
    expect(page!.cells[3]).toEqual({ x: 8, y: 112, w: 96, h: 96 });
    expect([page!.width, page!.height]).toEqual([320, 216]);
    expect([page!.first, page!.count]).toEqual([0, 5]);
  });

  it('leaves room under each cell for a label', () => {
    const [page] = sheetPages(3, { ...base, labels: true }, null);
    expect(page!.labelHeight).toBeGreaterThan(0);
    expect(page!.labels[0]!.y).toBe(8 + 96);
    expect(page!.height).toBe(8 + 96 + page!.labelHeight + 8);
  });

  it('splits into pages that each fit the page height', () => {
    const pages = sheetPages(10, base, 330);
    // A row is 104 tall with its gap: three rows fit in 330 after the top gap.
    expect(pages.map((p) => [p.first, p.count])).toEqual([[0, 9], [9, 1]]);
    expect(pages[0]!.height).toBe(330);
    expect(pages[1]!.cells[0]).toEqual({ x: 8, y: 8, w: 96, h: 96 });
  });

  it('refuses a layout with no room for a picture', () => {
    expect(() => sheetPages(1, { ...base, columns: 100 }, null)).toThrow(/too many columns/i);
  });
});

describe('fitLabel', () => {
  const measure = (s: string) => s.length * 10;
  it('keeps a name that fits', () => {
    expect(fitLabel('a.jpg', 100, measure)).toBe('a.jpg');
  });
  it('cuts the middle so the start and the extension stay', () => {
    const out = fitLabel('IMG_20240601_0001.jpg', 100, measure);
    expect(measure(out)).toBeLessThanOrEqual(100);
    expect(out).toMatch(/^IMG.*….*\.jpg$/);
  });
});

describe('paintSheet', () => {
  it('draws the ground, each picture and its label', () => {
    const calls: string[] = [];
    const ctx: SheetPainter<string> = {
      fillStyle: '',
      font: '',
      textAlign: 'center',
      textBaseline: 'middle',
      imageSmoothingEnabled: false,
      imageSmoothingQuality: 'low',
      fillRect: (...a) => calls.push(`rect ${a.join(',')}`),
      drawImage: (i, ...a) => calls.push(`img ${i} ${a.join(',')}`),
      fillText: (t, x, y) => calls.push(`text ${t} ${x},${y}`),
      measureText: (t) => ({ width: t.length * 6 }),
    };
    const [page] = sheetPages(2, { columns: 2, width: 216, gap: 8, ratio: 1, labels: true }, null);
    paintSheet(ctx, page!, [{ image: 'a', width: 96, height: 48, name: 'a.png' }, { image: 'b', width: 48, height: 96, name: 'b.png' }], { background: '#fff', ink: '#000' });
    expect(calls[0]).toBe(`rect 0,0,216,${page!.height}`);
    expect(calls).toContain('img a 8,32,96,48');
    expect(calls).toContain('img b 136,8,48,96');
    expect(calls.filter((c) => c.startsWith('text'))).toHaveLength(2);
  });
});
