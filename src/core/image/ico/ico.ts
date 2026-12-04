/**
 * Writing a Windows .ico file.
 *
 * An ICO is a small directory followed by the images it lists: a 6-byte
 * ICONDIR (reserved 0, type 1, count), one 16-byte ICONDIRENTRY per image
 * (width, height, palette size, reserved, planes, bits per pixel, byte length,
 * offset), then the image data. All numbers are little-endian.
 *
 * Each image here is a complete PNG file. PNG entries have been valid since
 * Windows Vista and every current browser reads them; the older alternative,
 * an uncompressed bitmap with an AND mask, is several times larger and only
 * matters for Windows XP. A width or height of 256 does not fit in one byte,
 * so the format stores it as 0.
 */

export interface IcoEntry {
  size: number;
  png: Uint8Array;
}

export const BASE_SIZES = [16, 32, 48] as const;
export const EXTRA_SIZES = [64, 128, 256] as const;

const HEADER = 6;
const ENTRY = 16;

export function buildIco(entries: readonly IcoEntry[]): Uint8Array {
  if (entries.length === 0) throw new Error('An icon needs at least one size.');
  for (const e of entries) {
    if (!Number.isInteger(e.size) || e.size < 1 || e.size > 256) throw new Error(`An icon size must be 1 to 256 pixels, not ${e.size}.`);
  }
  const dirBytes = HEADER + ENTRY * entries.length;
  const total = dirBytes + entries.reduce((s, e) => s + e.png.length, 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint16(0, 0, true);
  v.setUint16(2, 1, true);
  v.setUint16(4, entries.length, true);
  let offset = dirBytes;
  entries.forEach((e, i) => {
    const at = HEADER + ENTRY * i;
    v.setUint8(at, e.size === 256 ? 0 : e.size);
    v.setUint8(at + 1, e.size === 256 ? 0 : e.size);
    v.setUint8(at + 2, 0);
    v.setUint8(at + 3, 0);
    v.setUint16(at + 4, 1, true);
    v.setUint16(at + 6, 32, true);
    v.setUint32(at + 8, e.png.length, true);
    v.setUint32(at + 12, offset, true);
    out.set(e.png, offset);
    offset += e.png.length;
  });
  return out;
}

export type SquareMode = 'pad' | 'crop';

/**
 * What to draw into a square icon: the source rectangle in image pixels, and
 * where it lands as fractions of the square. Pad keeps the whole picture and
 * leaves transparent bars; crop fills the square from the centre.
 */
export function squareSource(w: number, h: number, mode: SquareMode) {
  if (mode === 'crop') {
    const side = Math.min(w, h);
    return { sx: (w - side) / 2, sy: (h - side) / 2, sw: side, sh: side, dx: 0, dy: 0, dw: 1, dh: 1 };
  }
  const long = Math.max(w, h);
  const dw = w / long;
  const dh = h / long;
  return { sx: 0, sy: 0, sw: w, sh: h, dx: (1 - dw) / 2, dy: (1 - dh) / 2, dw, dh };
}

export function icoName(name: string): string {
  if (!name) return 'favicon.ico';
  const dot = name.lastIndexOf('.');
  return `${dot > 0 ? name.slice(0, dot) : name}.ico`;
}
