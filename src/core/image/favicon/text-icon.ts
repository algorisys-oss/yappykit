/**
 * A favicon drawn from a letter, a few initials or an emoji, as SVG.
 *
 * The SVG is the master: the page shows it as the preview, ships it as
 * favicon.svg, and paints it onto a canvas for the PNG and ICO sizes, so all
 * of them match. The fonts are system font stacks, never a web font, because
 * an SVG used as an image or a favicon cannot load one; each device draws the
 * letter in its own closest font, which is why the PNGs are the fixed copy.
 */
import { escapeHtml } from '../../css/escape';

export type TextIconShape = 'square' | 'rounded' | 'circle';

export const TEXT_ICON_FONTS = [
  { value: 'sans', label: 'Sans serif', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif' },
  { value: 'serif', label: 'Serif', stack: 'Georgia, "Times New Roman", Times, serif' },
  { value: 'mono', label: 'Monospace', stack: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
  { value: 'rounded', label: 'Rounded', stack: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif' },
] as const;

export type TextIconFont = (typeof TEXT_ICON_FONTS)[number]['value'];

export interface TextIconSpec {
  text: string;
  shape: TextIconShape;
  background: string;
  color: string;
  font: TextIconFont;
  bold: boolean;
}

export const MAX_ICON_CHARS = 3;

/** Up to three characters as a person sees them: an emoji with a skin tone or a family is one. */
export function iconText(raw: string): string {
  const t = raw.trim();
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return [...seg.segment(t)].slice(0, MAX_ICON_CHARS).map((s) => s.segment).join('');
  }
  return [...t].slice(0, MAX_ICON_CHARS).join('');
}

const graphemes = (t: string) =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(t)].length : [...t].length;

/** Font size in a 100 unit box: one character fills about two thirds of it, three still fit across. */
const FONT_SIZE = [64, 64, 50, 38] as const;

export function textIconSvg(spec: TextIconSpec): string {
  const text = iconText(spec.text);
  const bg = escapeHtml(spec.background.trim());
  const transparent = bg === '' || bg.toLowerCase() === 'transparent';
  const shape = transparent
    ? ''
    : spec.shape === 'circle'
      ? `<circle cx="50" cy="50" r="50" fill="${bg}"/>`
      : `<rect width="100" height="100"${spec.shape === 'rounded' ? ' rx="22"' : ''} fill="${bg}"/>`;
  // A circle's corners are gone, so long text is pulled in a little further.
  const size = FONT_SIZE[Math.min(MAX_ICON_CHARS, graphemes(text))]! * (spec.shape === 'circle' && graphemes(text) > 1 ? 0.9 : 1);
  const font = TEXT_ICON_FONTS.find((f) => f.value === spec.font) ?? TEXT_ICON_FONTS[0];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${shape}` +
    `<text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-family="${escapeHtml(font.stack)}" ` +
    `font-size="${Math.round(size * 10) / 10}" font-weight="${spec.bold ? 700 : 400}" fill="${escapeHtml(spec.color.trim())}">${escapeHtml(text)}</text></svg>`
  );
}
