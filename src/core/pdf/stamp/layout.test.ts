import { describe, it, expect } from 'vitest';
import {
  PAPERS,
  mm,
  sheetFor,
  resizePlan,
  scaleRange,
  nUpGrid,
  nUpCells,
  sheets,
  bookletOrder,
  bookletCells,
  marginsForPage,
  nearestPaper,
  outputPageCount,
  nUpScale,
} from './layout';

const A4 = { width: 595.28, height: 841.89 };
const LETTER = { width: 612, height: 792 };

describe('mm', () => {
  it('converts millimetres to points', () => {
    expect(mm(25.4)).toBeCloseTo(72, 6);
    expect(mm(10)).toBeCloseTo(28.3465, 3);
  });
});

describe('sheetFor', () => {
  it('turns the paper to match the page', () => {
    expect(sheetFor('a4', { width: 100, height: 200 })).toEqual(PAPERS.a4);
    expect(sheetFor('a4', { width: 200, height: 100 })).toEqual({ width: PAPERS.a4.height, height: PAPERS.a4.width });
  });
});

describe('resizePlan', () => {
  it('keeps an A4 page at 100% on A4', () => {
    const p = resizePlan(A4, 'a4');
    expect(p.scale).toBe(1);
    expect(p.x).toBe(0);
    expect(p.y).toBe(0);
  });

  it('shrinks A4 to fit Letter, limited by the Letter height, and centres it across', () => {
    const p = resizePlan(A4, 'letter');
    expect(p.sheet).toEqual(LETTER);
    expect(p.scale).toBeCloseTo(792 / 841.89, 6);
    expect(Math.round(p.scale * 100)).toBe(94);
    expect(p.y).toBeCloseTo(0, 6);
    expect(p.x).toBeCloseTo((612 - 595.28 * p.scale) / 2, 6);
  });

  it('takes Letter to A4 at 97%, limited by the A4 width', () => {
    expect(Math.round(resizePlan(LETTER, 'a4').scale * 100)).toBe(97);
  });

  it('takes A4 to A5 at 70%, limited by the A5 width', () => {
    expect(Math.round(resizePlan(A4, 'a5').scale * 100)).toBe(70);
  });

  it('keeps a landscape page landscape', () => {
    expect(resizePlan({ width: 841.89, height: 595.28 }, 'letter').sheet).toEqual({ width: 792, height: 612 });
  });
});

describe('scaleRange', () => {
  it('rounds to whole percent and reports one value when every page matches', () => {
    expect(scaleRange([0.9407, 0.9407])).toEqual({ min: 94, max: 94 });
    expect(scaleRange([0.5, 1.2, 0.97])).toEqual({ min: 50, max: 120 });
  });
});

describe('nUpGrid', () => {
  it('turns the sheet sideways for 2 portrait pages and puts them side by side', () => {
    expect(nUpGrid(2, A4, 'a4')).toMatchObject({ cols: 2, rows: 1, sheet: { width: 841.89, height: 595.28 } });
  });

  it('keeps the sheet upright for 4 and 9 portrait pages', () => {
    expect(nUpGrid(4, A4, 'a4')).toMatchObject({ cols: 2, rows: 2, sheet: PAPERS.a4 });
    expect(nUpGrid(9, A4, 'a4')).toMatchObject({ cols: 3, rows: 3, sheet: PAPERS.a4 });
  });

  it('turns the sheet for 6 portrait A4 pages, 3 across and 2 down, where they come out larger', () => {
    // Upright, 2 x 3 or 3 x 2, a page is drawn at 33%; sideways, 3 x 2, at 35%.
    const g = nUpGrid(6, A4, 'a4');
    expect(g).toMatchObject({ cols: 3, rows: 2, sheet: { width: 841.89, height: 595.28 } });
    expect(g.scale).toBeCloseTo(595.28 / 2 / 841.89, 6);
  });

  it('stacks 2 landscape pages on an upright sheet', () => {
    expect(nUpGrid(2, { width: 841.89, height: 595.28 }, 'a4')).toMatchObject({ cols: 1, rows: 2, sheet: PAPERS.a4 });
  });
});

describe('nUpCells', () => {
  it('lists cells left to right, then top to bottom, inside the margin', () => {
    const cells = nUpCells({ cols: 2, rows: 2, sheet: { width: 220, height: 220 } }, 10, 0);
    expect(cells).toEqual([
      { x: 10, y: 110, width: 100, height: 100 },
      { x: 110, y: 110, width: 100, height: 100 },
      { x: 10, y: 10, width: 100, height: 100 },
      { x: 110, y: 10, width: 100, height: 100 },
    ]);
  });

  it('leaves the gap between cells and not at the edges', () => {
    const cells = nUpCells({ cols: 2, rows: 1, sheet: { width: 230, height: 120 } }, 10, 10);
    expect(cells).toEqual([
      { x: 10, y: 10, width: 100, height: 100 },
      { x: 120, y: 10, width: 100, height: 100 },
    ]);
  });
});

describe('sheets', () => {
  it('groups pages per sheet, the last one short', () => {
    expect(sheets(5, 2)).toEqual([[0, 1], [2, 3], [4]]);
    expect(sheets(4, 4)).toEqual([[0, 1, 2, 3]]);
    expect(sheets(0, 4)).toEqual([]);
  });
});

describe('bookletOrder', () => {
  it('orders 8 pages for saddle stitching, front then back of each sheet', () => {
    expect(bookletOrder(8)).toEqual([
      [8, 1],
      [2, 7],
      [6, 3],
      [4, 5],
    ]);
  });

  it('orders 4 pages on one sheet', () => {
    expect(bookletOrder(4)).toEqual([
      [4, 1],
      [2, 3],
    ]);
  });

  it('pads with blank pages (null) to a multiple of 4, at the back of the booklet', () => {
    expect(bookletOrder(5)).toEqual([
      [null, 1],
      [2, null],
      [null, 3],
      [4, 5],
    ]);
    expect(bookletOrder(1)).toEqual([
      [null, 1],
      [null, null],
    ]);
  });

  it('puts every page exactly once for a long document', () => {
    const order = bookletOrder(30).flat();
    expect(order).toHaveLength(32);
    expect(order.filter((p) => p !== null).sort((a, b) => a! - b!)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(bookletOrder(30)[0]).toEqual([null, 1]);
  });

  it('gives nothing for an empty document', () => {
    expect(bookletOrder(0)).toEqual([]);
  });
});

describe('bookletCells', () => {
  it('splits a sideways sheet into a left half and a right half', () => {
    const { sheet, cells } = bookletCells('a4');
    expect(sheet).toEqual({ width: 841.89, height: 595.28 });
    expect(cells[0]).toEqual({ x: 0, y: 0, width: 841.89 / 2, height: 595.28 });
    expect(cells[1]).toEqual({ x: 841.89 / 2, y: 0, width: 841.89 / 2, height: 595.28 });
  });
});

describe('marginsForPage', () => {
  const m = { top: 1, right: 2, bottom: 3, left: 4 };
  it('uses the margins as given without mirroring', () => {
    expect(marginsForPage(m, 1, false)).toEqual(m);
  });

  it('swaps left and right on even pages when mirrored, so the binding edge follows the spine', () => {
    expect(marginsForPage(m, 0, true)).toEqual(m);
    expect(marginsForPage(m, 1, true)).toEqual({ top: 1, right: 4, bottom: 3, left: 2 });
  });
});

describe('nearestPaper', () => {
  it('names the paper a page already is, either way up', () => {
    expect(nearestPaper(A4)).toBe('a4');
    expect(nearestPaper({ width: 792, height: 612 })).toBe('letter');
    expect(nearestPaper({ width: 300, height: 300 })).toBeNull();
  });
});

describe('outputPageCount', () => {
  it('keeps the page count for jobs that change pages in place', () => {
    expect(outputPageCount(5, 'page-numbers')).toBe(5);
    expect(outputPageCount(5, 'resize')).toBe(5);
  });

  it('counts sheets for n-up and printed sides for a booklet', () => {
    expect(outputPageCount(5, 'n-up', 2)).toBe(3);
    expect(outputPageCount(9, 'n-up', 9)).toBe(1);
    expect(outputPageCount(5, 'booklet')).toBe(4);
    expect(outputPageCount(4, 'booklet')).toBe(2);
  });
});

describe('nUpScale', () => {
  it('gives the scale a page really prints at, margin and gap included', () => {
    // Two A4 pages side by side on landscape A4, 5 mm margin and gap: 67%.
    expect(Math.round(nUpScale(2, A4, 'a4', true) * 100)).toBe(67);
    expect(Math.round(nUpScale(4, A4, 'a4', true) * 100)).toBe(46);
    expect(Math.round(nUpScale(4, A4, 'a4', false) * 100)).toBe(48);
    expect(Math.round(nUpScale(9, A4, 'a4', true) * 100)).toBe(30);
  });
});
