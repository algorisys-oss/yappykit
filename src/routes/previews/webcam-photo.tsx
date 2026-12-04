import { C, VIEWBOX, MONO } from './kit';

/** A webcam on a stand, and a frame with a countdown before the shot. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="52" cy="44" r="26" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="52" cy="44" r="13" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <circle cx="52" cy="44" r="5" fill={C.accent} />
      <path d="M52 70v12M36 88h32" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      <rect x="100" y="18" width="84" height="66" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="142" cy="48" r="16" fill={C.accent} />
      <text x="142" y="54" font-family={MONO} font-size="16" font-weight="700" fill={C.paper} text-anchor="middle">
        3
      </text>
      <path d="M108 30v-6h6M176 30v-6h-6M108 72v6h6M176 72v6h-6" fill="none" stroke={C.muted} stroke-width="2" />
    </svg>
  );
}
