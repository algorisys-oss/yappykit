import { C, MONO, VIEWBOX } from './kit';

/**
 * Swatches in the theme's own colours at different strengths: the picture must
 * stay within the palette tokens, so it shows the idea rather than random hues.
 */
export function Preview() {
  const fills = [C.accent, C.accentSoft, C.fg, C.muted, C.border, C.paper];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {fills.map((f, i) => (
        <rect x={16 + (i % 3) * 58} y={10 + Math.floor(i / 3) * 38} width="52" height="28" rx="4" fill={f} stroke={C.border} stroke-width="1.5" />
      ))}
      <text x="100" y="98" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.muted}>
        #RRGGBB
      </text>
    </svg>
  );
}
