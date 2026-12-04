/**
 * Turning pixels into characters.
 *
 * Each character stands for one cell of the picture, and a darker cell gets a
 * character with more ink. Two details decide whether the result looks like
 * the photo or like noise: the ramp must run evenly from blank to dense, and
 * the grid must allow for a character cell being about twice as tall as it is
 * wide. Without that second step every portrait comes out stretched to twice
 * its height.
 *
 * The caller scales the image to `cols` by `rows` first (a canvas does that
 * with proper averaging), so here each pixel is already one cell.
 */

export type CharsetId = 'classic' | 'blocks' | 'detailed';

/** Ramps run from blank paper to full ink. */
export const CHARSETS: Record<CharsetId, { label: string; ramp: readonly string[] }> = {
  classic: { label: 'Classic', ramp: [...' .:-=+*#%@'] },
  blocks: { label: 'Blocks', ramp: [...' ░▒▓█'] },
  // Paul Bourke's 70-level ramp, reversed to run light to dark.
  detailed: { label: 'Detailed', ramp: [...'$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. '].reverse() },
};

export const MIN_COLUMNS = 10;
/** Wider than this and no editor or chat window shows a line whole. */
export const MAX_COLUMNS = 300;
/** A monospaced character cell is close to twice as tall as it is wide. */
export const CELL_ASPECT = 2;

export function gridSize(imgW: number, imgH: number, wantCols: number): { cols: number; rows: number } {
  const cols = Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, Math.round(wantCols)));
  const rows = Math.max(1, Math.round((imgH / imgW) * cols / CELL_ASPECT));
  return { cols, rows };
}

/**
 * Perceived brightness, 0 to 255 (Rec. 601 weights), with transparency laid
 * over the page behind the art: white for dark text, black when inverted, so
 * a transparent area always prints as blank.
 */
export function brightness(r: number, g: number, b: number, a: number, background: number): number {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const alpha = a / 255;
  return lum * alpha + background * (1 - alpha);
}

/** The character for a brightness. Normal: dark is dense. Inverted: light is dense. */
export function charFor(value: number, ramp: readonly string[], invert: boolean): string {
  const ink = invert ? value / 255 : 1 - value / 255;
  return ramp[Math.round(ink * (ramp.length - 1))]!;
}

export function toAscii(
  px: { data: Uint8ClampedArray; width: number; height: number },
  opts: { charset: CharsetId; invert: boolean },
): string {
  const ramp = CHARSETS[opts.charset].ramp;
  const background = opts.invert ? 0 : 255;
  const lines: string[] = [];
  for (let y = 0; y < px.height; y++) {
    let line = '';
    for (let x = 0; x < px.width; x++) {
      const i = (y * px.width + x) * 4;
      const d = px.data;
      line += charFor(brightness(d[i]!, d[i + 1]!, d[i + 2]!, d[i + 3]!, background), ramp, opts.invert);
    }
    lines.push(line.trimEnd());
  }
  return lines.join('\n');
}
