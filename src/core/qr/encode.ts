/**
 * QR codes from text, sized by what the code has to survive.
 *
 * The visitor says where the code will live ("printed small", "may get
 * scratched") and this picks the error-correction level. Lower correction
 * means fewer, larger modules at the same print size, which is what a tiny
 * label needs; higher correction lets a scanner rebuild damaged parts. When
 * the chosen size has room for more correction at no extra modules, the level
 * is raised for free, so a short URL printed small still gets level H.
 *
 * Encoding is uqr's. Everything here is pure, so it runs on the main thread:
 * the largest code (version 40, 177 modules a side) encodes in milliseconds.
 */
import { encode } from 'uqr';

export type QrLevel = 'L' | 'M' | 'Q' | 'H';
export type QrPurpose = 'small' | 'everyday' | 'rough' | 'harsh';

export const PURPOSES: ReadonlyArray<{ value: QrPurpose; label: string; level: QrLevel }> = [
  { value: 'small', label: 'Printed small', level: 'L' },
  { value: 'everyday', label: 'Screen or paper', level: 'M' },
  { value: 'rough', label: 'May get scratched', level: 'Q' },
  { value: 'harsh', label: 'Must survive damage', level: 'H' },
];

/** How much of the code a scanner can rebuild at each level. */
export const RECOVERY: Record<QrLevel, string> = { L: '7%', M: '15%', Q: '25%', H: '30%' };

/** The standard asks for four light modules around the code; scanners rely on it. */
export const QUIET_ZONE = 4;

/** The most bytes any QR code holds: version 40 at level L. */
export const MAX_QR_BYTES = 2953;

const LEVELS: QrLevel[] = ['L', 'M', 'Q', 'H'];

export interface Qr {
  /** Rows of modules, quiet zone included; true is dark. */
  modules: boolean[][];
  /** Modules per side, quiet zone included. */
  size: number;
  version: number;
  /** The level the code was made at, possibly above the one asked for. */
  level: QrLevel;
  requested: QrLevel;
  /** UTF-8 bytes of the text. */
  bytes: number;
}

function utf8Length(text: string): number {
  if (/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/.test(text))
    throw new Error('The text has a broken character in it (half of an emoji, usually). Retype or remove it.');
  return new TextEncoder().encode(text).length;
}

function tryEncode(text: string, level: QrLevel, maxVersion = 40) {
  try {
    return encode(text, { ecc: level, border: QUIET_ZONE, maxVersion });
  } catch {
    return null;
  }
}

export function makeQr(text: string, purpose: QrPurpose): Qr {
  if (text === '') throw new Error('Type the text or link the code should hold.');
  // Every UTF-16 unit is at least one UTF-8 byte, so a huge paste is refused
  // here before anything walks it.
  if (text.length > MAX_QR_BYTES)
    throw new Error(`This is ${text.length} characters, too long for any QR code (the limit is ${MAX_QR_BYTES} bytes). Shorten it, or link to a page that holds it.`);
  const bytes = utf8Length(text);
  const requested = PURPOSES.find((p) => p.value === purpose)!.level;
  if (bytes > MAX_QR_BYTES) throw new Error(`This is ${bytes} bytes, too long for any QR code (the limit is ${MAX_QR_BYTES}). Shorten it, or link to a page that holds it.`);
  let qr = tryEncode(text, requested);
  if (!qr)
    throw new Error(
      `This is ${bytes} bytes, too long for a QR code at this level. Choose "${PURPOSES[0]!.label}" for more room, or shorten the text.`,
    );
  let level = requested;
  // Same version, more correction: free robustness, so take the highest that fits.
  for (const higher of LEVELS.slice(LEVELS.indexOf(requested) + 1)) {
    const up = tryEncode(text, higher, qr.version);
    if (up && up.version === qr.version) {
      qr = up;
      level = higher;
    }
  }
  return { modules: qr.data, size: qr.size, version: qr.version, level, requested, bytes };
}

/**
 * The code as an SVG, one unit per module, black on white whatever the page
 * theme: scanners need dark modules on a light ground, and a file outlives
 * the theme it was made in.
 */
export function qrSvg(modules: boolean[][]): string {
  const n = modules.length;
  let d = '';
  modules.forEach((row, y) => {
    for (let x = 0; x < n; ) {
      if (!row[x]) {
        x++;
        continue;
      }
      let w = 1;
      while (row[x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  });
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 8}" height="${n * 8}" shape-rendering="crispEdges">` +
    `<rect width="${n}" height="${n}" fill="#ffffff"/><path d="${d}" fill="#000000"/></svg>`
  );
}
