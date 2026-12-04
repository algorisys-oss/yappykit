/**
 * Frosted glass: a see-through tint over a blurred copy of whatever is behind.
 *
 * The blur only has something to work on when the backdrop is busy. Over a flat
 * colour the pane is just a translucent box, so the page that uses this module
 * always previews it over shapes and colours, and says so.
 */
import { contrastOf, parseHex, rgba } from './colour';
import { cssRule } from './rule';

export interface GlassSpec {
  tint: string;
  /** Opacity of the tint, 0 to 100. */
  opacity: number;
  /** Backdrop blur in px. */
  blur: number;
  /** Backdrop saturate in percent; 100 changes nothing. */
  saturate: number;
  /** Opacity of the white 1px edge, 0 to 100; 0 leaves the border out. */
  border: number;
  radius: number;
}

export interface GlassPreset {
  name: string;
  spec: GlassSpec;
  /** The text colour that reads on this pane. */
  text: string;
}

export function glassDeclarations(spec: GlassSpec): string[] {
  const filters = [spec.blur > 0 ? `blur(${spec.blur}px)` : '', spec.saturate !== 100 ? `saturate(${spec.saturate}%)` : '']
    .filter(Boolean)
    .join(' ');
  return [
    `background: ${tintCss(spec.tint, spec.opacity)}`,
    // Safari shipped the property prefixed and still needs it in some versions.
    filters && `-webkit-backdrop-filter: ${filters}`,
    filters && `backdrop-filter: ${filters}`,
    spec.border > 0 ? `border: 1px solid rgba(255, 255, 255, ${Math.round(spec.border) / 100})` : '',
    spec.radius > 0 ? `border-radius: ${spec.radius}px` : '',
  ].filter(Boolean);
}

function tintCss(tint: string, opacity: number): string {
  const a = Math.max(0, Math.min(100, opacity)) / 100;
  const rgb = parseHex(tint);
  if (!rgb) return rgba(tint, a);
  // rgba even at 100%, so the opacity stays one number to edit in the pasted CSS.
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.round(a * 100) / 100})`;
}

/** Below this tint opacity, text over an unblurred backdrop is a gamble, so a fallback is written. */
const FALLBACK_OPACITY = 85;

/**
 * The rule to paste. A browser without backdrop-filter draws the tint over a
 * sharp backdrop, which can leave the text unreadable, so the @supports block
 * thickens the tint there instead of trusting the blur to help.
 */
export function glassCss(selector: string, spec: GlassSpec, text: string): string {
  const rule = cssRule(selector, [...glassDeclarations(spec), `color: ${text}`]);
  if (spec.opacity >= FALLBACK_OPACITY) return rule;
  const inner = cssRule(selector, [`background: ${tintCss(spec.tint, FALLBACK_OPACITY)}`])
    .split('\n')
    .map((l) => `  ${l}`)
    .join('\n');
  return `${rule}\n\n@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {\n${inner}\n}`;
}

/**
 * The weakest contrast the text gets, taking each backdrop colour on its own
 * under the tint. Blur averages neighbouring colours, which mostly lands
 * between them in lightness; because sRGB is gamma-encoded, the average of two
 * saturated colours can be slightly darker than both, so this is close to the
 * worst case rather than a bound, and the page says so. Saturate is ignored;
 * it shifts colour more than lightness.
 */
export function glassTextContrast(
  spec: GlassSpec,
  text: string,
  backdrops: readonly string[],
): { ratio: number; backdrop: string } | null {
  let worst: { ratio: number; backdrop: string } | null = null;
  for (const b of backdrops) {
    const r = contrastOf(text, { color: spec.tint, alpha: spec.opacity / 100, over: b });
    if (r === null) return null;
    if (!worst || r < worst.ratio) worst = { ratio: r, backdrop: b };
  }
  return worst;
}

export const GLASS_PRESETS: readonly GlassPreset[] = [
  { name: 'Frosted', spec: { tint: '#ffffff', opacity: 25, blur: 16, saturate: 180, border: 35, radius: 20 }, text: '#0f172a' },
  { name: 'Clear', spec: { tint: '#ffffff', opacity: 10, blur: 8, saturate: 120, border: 25, radius: 16 }, text: '#0f172a' },
  { name: 'Milky', spec: { tint: '#ffffff', opacity: 55, blur: 24, saturate: 140, border: 50, radius: 24 }, text: '#0f172a' },
  { name: 'Smoked', spec: { tint: '#0f172a', opacity: 45, blur: 16, saturate: 160, border: 15, radius: 20 }, text: '#ffffff' },
  { name: 'Tinted', spec: { tint: '#1e3a8a', opacity: 55, blur: 20, saturate: 200, border: 25, radius: 20 }, text: '#ffffff' },
];
