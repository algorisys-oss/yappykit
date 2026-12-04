import { C, MONO, VIEWBOX } from './kit';

/** One stack of money, then twice as much, and the shortcut that says how long it takes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M16 90 H184" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="30" y="62" width="30" height="28" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="92" y="34" width="30" height="56" rx="3" fill={C.accent} />
      <path d="M62 58 Q78 36 88 36" fill="none" stroke={C.muted} stroke-width="2" stroke-dasharray="3 3" />
      <text x="107" y="27" fill={C.accent} font-size="12" font-weight="700" font-family={MONO} text-anchor="middle">
        ×2
      </text>
      <rect x="136" y="38" width="50" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="161" y="58" fill={C.fg} font-size="12" font-weight="700" font-family={MONO} text-anchor="middle">
        72/r
      </text>
    </svg>
  );
}
