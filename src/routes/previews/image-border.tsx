import { C, MONO, VIEWBOX } from './kit';

/** A landscape photo padded into a square post: bands above and below, nothing cropped. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="30" width="64" height="44" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M16 68 L34 46 L46 58 L54 52 L68 68 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M82 52 H96" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M91 47 L97 52 L91 57" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="108" y="8" width="80" height="80" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="114" y="25" width="68" height="46" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <path d="M120 66 L138 44 L150 56 L158 50 L176 66 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <text x="148" y="100" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        1:1
      </text>
    </svg>
  );
}
