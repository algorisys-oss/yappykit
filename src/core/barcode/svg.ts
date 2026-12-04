/**
 * Barcodes as SVG text: one unit per module, black bars on white, so the file
 * scales to any print size without blurring and rasterises to a crisp PNG at
 * any whole number of pixels per module.
 *
 * The quiet zones are part of the drawing, not left to the layout it is
 * dropped into: a barcode pasted flush against other artwork is the most
 * common reason a printed code will not scan.
 */
import { retailModules, type RetailKind } from './ean';

export interface Bar {
  x: number;
  w: number;
}

/** Runs of dark modules as bars. */
export function barRuns(modules: string): Bar[] {
  const bars: Bar[] = [];
  for (let x = 0; x < modules.length; ) {
    if (modules[x] !== '1') {
      x++;
      continue;
    }
    let w = 1;
    while (modules[x + w] === '1') w++;
    bars.push({ x, w });
    x += w;
  }
  return bars;
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FONT = 'font-family="ui-monospace, Menlo, Consolas, monospace"';

function frame(w: number, h: number, body: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}" shape-rendering="crispEdges">` +
    `<rect width="${w}" height="${h}" fill="#ffffff"/>${body}</svg>`
  );
}

/** Code 128 needs ten modules of quiet zone each side. */
const LINEAR_QUIET = 10;
const LINEAR_BAR = 50;

/** A plain linear barcode with its human-readable text centred below. */
export function linearSvg(modules: string, text: string): string {
  const w = modules.length + LINEAR_QUIET * 2;
  const h = LINEAR_BAR + (text ? 20 : 10);
  const bars = barRuns(modules)
    .map((b) => `<rect x="${b.x + LINEAR_QUIET}" y="0" width="${b.w}" height="${LINEAR_BAR}" fill="#000000"/>`)
    .join('');
  const label = text
    ? `<text x="${w / 2}" y="${LINEAR_BAR + 11}" font-size="10" text-anchor="middle" fill="#000000" ${FONT}>${xml(text)}</text>`
    : '';
  return frame(w, h, `<g transform="translate(0 5)">${bars}${label}</g>`);
}

/** GS1 quiet zones, in modules: left and right. */
const RETAIL_QUIET: Record<RetailKind, [number, number]> = { ean13: [11, 7], ean8: [7, 7], upca: [9, 9] };
const BAR = 60;
const GUARD = 66;
const DIGIT = 10;

/** Which modules are drawn long (the guards, and UPC-A's first and last digit). */
function longModules(kind: RetailKind): Array<[number, number]> {
  if (kind === 'ean8') return [[0, 3], [31, 36], [64, 67]];
  if (kind === 'upca') return [[0, 10], [45, 50], [85, 95]];
  return [[0, 3], [45, 50], [92, 95]];
}

/** Digit groups: the text, the module range it sits under (or beside), and whether it is outside the bars. */
function groups(digits: string, kind: RetailKind): Array<{ text: string; from: number; to: number; outside?: boolean }> {
  if (kind === 'ean8') return [{ text: digits.slice(0, 4), from: 3, to: 31 }, { text: digits.slice(4), from: 36, to: 64 }];
  if (kind === 'upca')
    return [
      { text: digits[0]!, from: -7, to: 0, outside: true },
      { text: digits.slice(1, 6), from: 10, to: 45 },
      { text: digits.slice(6, 11), from: 50, to: 85 },
      { text: digits[11]!, from: 95, to: 102, outside: true },
    ];
  return [
    { text: digits[0]!, from: -8, to: -1, outside: true },
    { text: digits.slice(1, 7), from: 3, to: 45 },
    { text: digits.slice(7), from: 50, to: 92 },
  ];
}

/** An EAN-13, EAN-8 or UPC-A with long guard bars and the digits printed in their groups. */
export function retailSvg(digits: string, kind: RetailKind): string {
  const modules = retailModules(digits, kind);
  const [ql, qr] = RETAIL_QUIET[kind];
  const w = modules.length + ql + qr;
  const h = GUARD + DIGIT;
  const long = longModules(kind);
  const isLong = (x: number) => long.some(([a, b]) => x >= a && x < b);
  const bars = barRuns(modules)
    .map((b) => `<rect x="${b.x + ql}" y="0" width="${b.w}" height="${isLong(b.x) ? GUARD : BAR}" fill="#000000"/>`)
    .join('');
  const text = groups(digits, kind)
    .map((g) => {
      const cx = ql + (g.from + g.to) / 2;
      const size = g.outside ? 8 : DIGIT;
      const spread = g.text.length > 1 ? ` textLength="${g.to - g.from - 4}" lengthAdjust="spacing"` : '';
      return `<text x="${cx}" y="${BAR + DIGIT - 1}" font-size="${size}" text-anchor="middle" fill="#000000" ${FONT}${spread}>${g.text}</text>`;
    })
    .join('');
  return frame(w, h, `<g transform="translate(0 3)">${bars}${text}</g>`);
}
