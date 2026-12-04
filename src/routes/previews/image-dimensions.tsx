import { C, MONO, VIEWBOX } from './kit';

/** A picture with its width and height measured along two edges, and its ratio. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="96" height="54" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M36 62 L64 34 L84 52 L96 42 L120 62 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M30 80 H126 M30 76 V84 M126 76 V84" stroke={C.accent} stroke-width="1.5" />
      <text x="78" y="96" text-anchor="middle" font-family={MONO} font-size="9" fill={C.fg}>
        1920
      </text>
      <path d="M18 14 V68 M14 14 H22 M14 68 H22" stroke={C.accent} stroke-width="1.5" />
      <text x="12" y="44" text-anchor="middle" font-family={MONO} font-size="8" fill={C.fg} transform="rotate(-90 12 44)">
        1080
      </text>
      <rect x="138" y="28" width="50" height="26" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="163" y="45" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        16:9
      </text>
    </svg>
  );
}
