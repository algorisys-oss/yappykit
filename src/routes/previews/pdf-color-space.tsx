import { C, VIEWBOX, MONO } from './kit';

/** Four ink swatches against three light swatches: the CMYK or RGB question. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="20" width="80" height="64" rx="4" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <circle cx="40" cy="44" r="10" fill={C.accent} />
      <circle cx="60" cy="44" r="10" fill={C.accent} opacity="0.6" />
      <circle cx="40" cy="64" r="10" fill={C.accent} opacity="0.35" />
      <circle cx="60" cy="64" r="10" fill={C.fg} />
      <text x="78" y="58" font-family={MONO} font-size="9" fill={C.fg}>K</text>
      <rect x="104" y="20" width="80" height="64" rx="4" fill={C.paper} stroke={C.muted} stroke-width="2" stroke-dasharray="5 3" />
      <rect x="118" y="38" width="14" height="28" rx="2" fill={C.muted} />
      <rect x="137" y="38" width="14" height="28" rx="2" fill={C.muted} opacity="0.6" />
      <rect x="156" y="38" width="14" height="28" rx="2" fill={C.muted} opacity="0.35" />
    </svg>
  );
}
