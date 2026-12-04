/**
 * Pixels and paper: the dpi a print of a given size gets, and the pixels a
 * print needs. How big a file prints at a dpi is printSize in ./resolution.
 *
 * A picture is printed the way round that fits, so a landscape photo on
 * "8 x 10" paper is laid on 10 x 8. When the shapes differ, the print is
 * cropped, and the side that loses pixels is named.
 */

const CM_PER_IN = 2.54;
const MM_PER_IN = 25.4;

export interface PrintSize {
  widthIn: number;
  heightIn: number;
}

/** Paper sizes by name. ISO sizes in mm, US sizes in inches. */
const PAPER: Record<string, PrintSize> = {
  a6: { widthIn: 105 / MM_PER_IN, heightIn: 148 / MM_PER_IN },
  a5: { widthIn: 148 / MM_PER_IN, heightIn: 210 / MM_PER_IN },
  a4: { widthIn: 210 / MM_PER_IN, heightIn: 297 / MM_PER_IN },
  a3: { widthIn: 297 / MM_PER_IN, heightIn: 420 / MM_PER_IN },
  a2: { widthIn: 420 / MM_PER_IN, heightIn: 594 / MM_PER_IN },
  letter: { widthIn: 8.5, heightIn: 11 },
  legal: { widthIn: 8.5, heightIn: 14 },
  tabloid: { widthIn: 11, heightIn: 17 },
};

const PAIR = /^(\d+(?:\.\d+)?)\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)\s*(in|inch|inches|"|cm|mm)?$/i;

export function parsePrintSize(text: string): PrintSize | null {
  const typed = text.trim().toLowerCase();
  if (typed === '') return null;
  const named = PAPER[typed.replace(/\s+/g, '')];
  if (named) return named;
  const m = PAIR.exec(typed);
  if (!m) throw new Error('Type a print size such as 8 x 10, 20 x 30 cm or A4.');
  const per = m[3] === 'cm' ? CM_PER_IN : m[3] === 'mm' ? MM_PER_IN : 1;
  const widthIn = Number(m[1]) / per;
  const heightIn = Number(m[2]) / per;
  if (!(widthIn > 0 && heightIn > 0)) throw new Error('Both sides of the print must be more than zero.');
  return { widthIn, heightIn };
}

export interface PrintDpi {
  /** The dpi the print gets: the lower of the two directions, because the picture is scaled to fill. */
  dpi: number;
  /** Pixels per inch along the picture's width and height. */
  across: number;
  down: number;
  /** The paper was turned to match the picture. */
  rotated: boolean;
  /** Which side of the picture is trimmed to fill the paper, or null when the shapes match within 1%. */
  crop: 'width' | 'height' | null;
}

export function printDpi(width: number, height: number, print: PrintSize): PrintDpi {
  if (!(width > 0 && height > 0)) throw new Error('Width and height must be more than zero pixels.');
  const rotated = width > height !== print.widthIn > print.heightIn && print.widthIn !== print.heightIn && width !== height;
  const [pw, ph] = rotated ? [print.heightIn, print.widthIn] : [print.widthIn, print.heightIn];
  const across = width / pw;
  const down = height / ph;
  const off = across / down - 1;
  return { dpi: Math.min(across, down), across, down, rotated, crop: Math.abs(off) <= 0.01 ? null : off > 0 ? 'width' : 'height' };
}

export function pixelsForPrint(print: PrintSize, dpi: number): { width: number; height: number } {
  if (!(dpi > 0)) throw new Error('Dots per inch must be more than zero.');
  return { width: Math.round(print.widthIn * dpi), height: Math.round(print.heightIn * dpi) };
}

/** What a dpi is good enough for. The same bands the Resolution Calculator offers. */
export function printQuality(dpi: number): string {
  if (dpi >= 300) return 'Sharp photo quality, even up close';
  if (dpi >= 240) return 'A good photo print';
  if (dpi >= 150) return 'Fine for a poster seen from a step back';
  if (dpi >= 100) return 'Fine for a banner seen from across a room';
  return 'Likely to look soft or blocky';
}
