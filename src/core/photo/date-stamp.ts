/**
 * The orange date a film compact burned into the corner of a print: the text
 * in the camera's styles, the seven-segment glyphs it was drawn in, and where
 * the stamp sits on a photo of a given size. Painting is the page's job; this
 * is plain geometry so it can be tested.
 */

export type StampOrder = 'ymd' | 'mdy' | 'dmy';

export const STAMP_FORMATS: { value: StampOrder; label: string }[] = [
  { value: 'ymd', label: "'26 12 3" },
  { value: 'mdy', label: "12 3 '26" },
  { value: 'dmy', label: "3 12 '26" },
];

/** Year as two digits after an apostrophe, month and day unpadded, as the cameras printed them. */
export function stampText(d: Date, order: StampOrder, withTime: boolean): string {
  const y = `'${String(d.getFullYear() % 100).padStart(2, '0')}`;
  const m = String(d.getMonth() + 1), day = String(d.getDate());
  const date = order === 'ymd' ? `${y} ${m} ${day}` : order === 'mdy' ? `${m} ${day} ${y}` : `${day} ${m} ${y}`;
  return withTime ? `${date}  ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` : date;
}

/** Segments a to g in the usual order: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle. */
const DIGITS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};

/** The parts to light for one character: segment letters, 'apos' or the colon's two dots. */
export function segmentsFor(ch: string): string[] {
  if (ch in DIGITS) return DIGITS[ch]!.split('');
  if (ch === "'") return ['apos'];
  if (ch === ':') return ['dot-top', 'dot-bottom'];
  return [];
}

/** How far the pen moves after each character, in digit heights. */
export function advanceOf(ch: string): number {
  if (ch in DIGITS) return 0.72;
  if (ch === ' ') return 0.42;
  return 0.3;
}

export type StampCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface StampLayout {
  x: number;
  y: number;
  width: number;
  digitHeight: number;
}

/** Digit height is `size` percent of the short side; the margin from the edges is the same. */
export function stampLayout(w: number, h: number, text: string, opt: { corner: StampCorner; size: number }): StampLayout {
  const digitHeight = (opt.size / 100) * Math.min(w, h);
  const width = [...text].reduce((sum, ch) => sum + advanceOf(ch), 0) * digitHeight;
  const margin = digitHeight;
  const x = opt.corner.endsWith('right') ? w - margin - width : margin;
  const y = opt.corner.startsWith('bottom') ? h - margin - digitHeight : margin;
  return { x, y, width, digitHeight };
}
