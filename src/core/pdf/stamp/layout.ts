/**
 * Page layout arithmetic for the resize, n-up, booklet and margin tools:
 * paper sizes, scale-to-fit, imposition grids and the saddle-stitch order.
 * Pure; layout.test.ts holds the exact numbers.
 */
import type { Box, Margins, Size } from './geometry';

export type PaperKey = 'a4' | 'letter' | 'a5' | 'legal';

/** Upright sizes in points. A sizes are ISO 216 in millimetres, converted. */
export const PAPERS: Record<PaperKey, Size> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
  a5: { width: 419.53, height: 595.28 },
  legal: { width: 612, height: 1008 },
};

export const PAPER_LABELS: Record<PaperKey, string> = {
  a4: 'A4',
  letter: 'Letter',
  a5: 'A5',
  legal: 'Legal',
};

export const mm = (n: number) => (n * 72) / 25.4;

const landscape = (s: Size): Size => ({ width: s.height, height: s.width });

/** The paper turned the same way as the page, so a landscape page is not shrunk onto a portrait sheet. */
export function sheetFor(paper: PaperKey, page: Size): Size {
  const p = PAPERS[paper];
  return page.width > page.height ? landscape(p) : { ...p };
}

/** The paper a page already is, either way up, to within a couple of points. */
export function nearestPaper(page: Size): PaperKey | null {
  const near = (a: number, b: number) => Math.abs(a - b) < 2;
  for (const key of Object.keys(PAPERS) as PaperKey[]) {
    const p = PAPERS[key];
    if ((near(p.width, page.width) && near(p.height, page.height)) || (near(p.width, page.height) && near(p.height, page.width)))
      return key;
  }
  return null;
}

export interface ResizePlan {
  sheet: Size;
  scale: number;
  /** Bottom-left of the scaled page on the sheet. */
  x: number;
  y: number;
}

/** Scale a displayed page to fit the paper, centred, keeping its proportions. */
export function resizePlan(page: Size, paper: PaperKey): ResizePlan {
  const sheet = sheetFor(paper, page);
  const scale = Math.min(sheet.width / page.width, sheet.height / page.height);
  return {
    sheet,
    scale,
    x: (sheet.width - page.width * scale) / 2,
    y: (sheet.height - page.height * scale) / 2,
  };
}

/** The smallest and largest scale across pages, as whole percents. */
export function scaleRange(scales: readonly number[]): { min: number; max: number } {
  const pct = scales.map((s) => Math.round(s * 100));
  return { min: Math.min(...pct), max: Math.max(...pct) };
}

export interface Grid {
  cols: number;
  rows: number;
  sheet: Size;
  /** Scale a page of the given size gets in one cell, with no margin. */
  scale?: number;
}

/**
 * The grid and sheet direction that print `n` pages of the given size
 * largest. Every split of n into columns times rows is tried on the sheet
 * both ways up; on a tie the upright sheet and the earlier split win, so the
 * result never flips on rounding.
 */
export function nUpGrid(n: number, page: Size, paper: PaperKey): Grid & { scale: number } {
  const upright = PAPERS[paper];
  let best: (Grid & { scale: number }) | null = null;
  for (const sheet of [upright, landscape(upright)]) {
    for (let cols = 1; cols <= n; cols++) {
      if (n % cols !== 0) continue;
      const rows = n / cols;
      const scale = Math.min(sheet.width / cols / page.width, sheet.height / rows / page.height);
      if (!best || scale > best.scale + 1e-9) best = { cols, rows, sheet: { ...sheet }, scale };
    }
  }
  return best!;
}

/** The cells of a grid, left to right then top to bottom, inside `margin`, `gap` apart. */
export function nUpCells(grid: Grid, margin: number, gap: number): Box[] {
  const width = (grid.sheet.width - 2 * margin - gap * (grid.cols - 1)) / grid.cols;
  const height = (grid.sheet.height - 2 * margin - gap * (grid.rows - 1)) / grid.rows;
  const cells: Box[] = [];
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      cells.push({
        x: margin + c * (width + gap),
        y: grid.sheet.height - margin - (r + 1) * height - r * gap,
        width,
        height,
      });
    }
  }
  return cells;
}

/** Outer margin of an n-up sheet, inside what home printers can reach. */
export const NUP_MARGIN = mm(5);
/** Space between pages when the visitor asks for it. */
export const NUP_GAP = mm(5);

/** The scale a page of this size really prints at on an n-up sheet, margin and gap included. */
export function nUpScale(n: number, page: Size, paper: PaperKey, gap: boolean): number {
  const grid = nUpGrid(n, page, paper);
  const cell = nUpCells(grid, NUP_MARGIN, gap ? NUP_GAP : 0)[0]!;
  return Math.min(cell.width / page.width, cell.height / page.height);
}

/** 0-based page indexes, `perSheet` to a sheet. */
export function sheets(pageCount: number, perSheet: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < pageCount; i += perSheet) out.push(Array.from({ length: Math.min(perSheet, pageCount - i) }, (_, k) => i + k));
  return out;
}

/**
 * Saddle-stitch imposition: the pages (1-based, null for a blank) on each
 * printed side, left then right, front of sheet 1, back of sheet 1, front of
 * sheet 2 and so on. The count is padded to a multiple of 4 with blanks at
 * the end, because a folded sheet carries four pages. Stacked, folded and
 * stapled, the sheets then read 1, 2, 3 ... in order.
 */
export function bookletOrder(pageCount: number): Array<[number | null, number | null]> {
  const n = Math.ceil(pageCount / 4) * 4;
  const real = (p: number) => (p <= pageCount ? p : null);
  const sides: Array<[number | null, number | null]> = [];
  for (let i = 0; i < n / 4; i++) {
    sides.push([real(n - 2 * i), real(2 * i + 1)]);
    sides.push([real(2 * i + 2), real(n - 2 * i - 1)]);
  }
  return sides;
}

/** A booklet side: the paper turned sideways and split down the fold. */
export function bookletCells(paper: PaperKey): { sheet: Size; cells: [Box, Box] } {
  const sheet = landscape(PAPERS[paper]);
  const half = sheet.width / 2;
  return {
    sheet,
    cells: [
      { x: 0, y: 0, width: half, height: sheet.height },
      { x: half, y: 0, width: half, height: sheet.height },
    ],
  };
}

/**
 * The margins for one page (0-based). Mirrored, the left margin moves to the
 * right on even-numbered pages, which are the backs of the sheets when printed
 * double-sided, so the extra space always sits on the spine side.
 */
export function marginsForPage(m: Margins, index: number, mirror: boolean): Margins {
  if (!mirror || index % 2 === 0) return { ...m };
  return { top: m.top, right: m.left, bottom: m.bottom, left: m.right };
}

/**
 * Pages in the output, known before any work is done, so the preview picker
 * never asks for a sheet that a change of layout has just removed.
 */
export function outputPageCount(pageCount: number, kind: string, perSheet = 1): number {
  if (kind === 'n-up') return Math.ceil(pageCount / perSheet);
  if (kind === 'booklet') return (Math.ceil(pageCount / 4) * 4) / 2;
  return pageCount;
}
