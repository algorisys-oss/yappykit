/**
 * Video to ASCII: the sizes and looks of the canvas each frame's text is
 * drawn on. The characters themselves come from core/image/ascii, the same
 * mapping the image tool uses.
 *
 * The colours are painted into the saved video, so they are fixed values
 * rather than theme tokens.
 */
export const ASCII_STYLES = [
  // Light text on dark: dense characters must sit on the bright parts, so the ramp is inverted.
  { value: 'terminal', label: 'Green screen', background: '#0b120d', ink: '#7dffa0', invert: true },
  { value: 'mono', label: 'White on black', background: '#000000', ink: '#f2f2f2', invert: true },
  { value: 'paper', label: 'Black on white', background: '#ffffff', ink: '#111111', invert: false },
] as const;
export type AsciiStyle = (typeof ASCII_STYLES)[number]['value'];

/**
 * Font size and canvas size for a grid of cols x rows characters, close to
 * `targetWidth` wide. `charWidth` is a character's width as a share of the
 * font size (about 0.6 for common monospace fonts); lines are one font size apart.
 */
export function asciiCanvasSize(cols: number, rows: number, targetWidth: number, charWidth: number) {
  const fontPx = Math.max(6, Math.round(targetWidth / (cols * charWidth)));
  const even = (n: number) => Math.ceil(n / 2) * 2;
  return { fontPx, width: even(cols * fontPx * charWidth), height: even(rows * fontPx) };
}
