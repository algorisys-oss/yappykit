/**
 * Page sizes as a person names them.
 *
 * A PDF stores a page as a rectangle in points (1/72 inch) and a rotation the
 * viewer applies on top. "Is this A4, and is it landscape?" is answered from
 * both: the rectangle names the paper, and the rotation decides which way up it
 * is shown.
 */

const MM_PER_PT = 25.4 / 72;

/** 1 mm, in points. Real files round A4 to 595 x 842, which is well inside this. */
const TOLERANCE_PT = 72 / 25.4;

/** Portrait width and height in points. */
const PAPERS: ReadonlyArray<readonly [string, number, number]> = [
  ['A3', 841.89, 1190.55],
  ['A4', 595.28, 841.89],
  ['A5', 419.53, 595.28],
  ['A6', 297.64, 419.53],
  ['B4', 708.66, 1000.63],
  ['B5', 498.9, 708.66],
  ['Letter', 612, 792],
  ['Legal', 612, 1008],
  ['Tabloid', 792, 1224],
  ['Executive', 522, 756],
];

export function paperName(width: number, height: number): string | null {
  const short = Math.min(width, height);
  const long = Math.max(width, height);
  for (const [name, w, h] of PAPERS) {
    if (Math.abs(short - w) <= TOLERANCE_PT && Math.abs(long - h) <= TOLERANCE_PT) return name;
  }
  return null;
}

const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places;

export function toUnits(pt: number): { pt: number; mm: number; in: number } {
  return { pt: round(pt, 2), mm: round(pt * MM_PER_PT, 1), in: round(pt / 72, 2) };
}

export interface PageBox {
  width: number;
  height: number;
  /** As stored; any multiple of 90, negative or past 360 included. */
  rotation: number;
}

export type Orientation = 'portrait' | 'landscape' | 'square';

export interface PageSize {
  number: number;
  width: number;
  height: number;
  rotation: number;
  /** The size as a viewer shows it, after rotation. */
  shownWidth: number;
  shownHeight: number;
  orientation: Orientation;
  paper: string | null;
  /** Not the size and turn most pages in the document share. */
  differs: boolean;
}

export interface PagesSummary {
  pages: PageSize[];
  /** The most common size and turn. Null only for a document with no pages. */
  usual: PageSize | null;
  mixed: boolean;
}

function orientationOf(w: number, h: number): Orientation {
  if (Math.abs(w - h) < 0.5) return 'square';
  return w > h ? 'landscape' : 'portrait';
}

export function describePages(boxes: readonly PageBox[]): PagesSummary {
  const pages: PageSize[] = boxes.map((b, i) => {
    const rotation = ((Math.round(b.rotation / 90) * 90) % 360 + 360) % 360;
    const turned = rotation === 90 || rotation === 270;
    const shownWidth = round(turned ? b.height : b.width, 2);
    const shownHeight = round(turned ? b.width : b.height, 2);
    return {
      number: i + 1,
      width: round(b.width, 2),
      height: round(b.height, 2),
      rotation,
      shownWidth,
      shownHeight,
      orientation: orientationOf(shownWidth, shownHeight),
      paper: paperName(b.width, b.height),
      differs: false,
    };
  });

  // Sizes are compared after rounding to a tenth of a point: two pages a
  // thousandth apart are the same sheet to anyone holding them.
  const keyOf = (p: PageSize) => `${round(p.shownWidth, 1)}x${round(p.shownHeight, 1)}`;
  const tally = new Map<string, number>();
  for (const p of pages) tally.set(keyOf(p), (tally.get(keyOf(p)) ?? 0) + 1);
  let usualKey = '';
  let best = 0;
  // The first size to reach the top count wins a tie, so the answer follows page order.
  for (const p of pages) {
    const n = tally.get(keyOf(p))!;
    if (n > best) {
      best = n;
      usualKey = keyOf(p);
    }
  }
  for (const p of pages) p.differs = keyOf(p) !== usualKey;
  return {
    pages,
    usual: pages.find((p) => !p.differs) ?? null,
    mixed: pages.some((p) => p.differs),
  };
}
