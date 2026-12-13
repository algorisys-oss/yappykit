import { C, VIEWBOX } from './kit';

/** A photo with a clip sliding out of its back. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="92" y="34" width="78" height="50" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M124 49 L140 59 L124 69 Z" fill={C.accent} />
      <rect x="30" y="20" width="78" height="56" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M36 70 L58 46 L74 60 L84 52 L102 70 Z" fill={C.muted} opacity="0.6" />
      <circle cx="90" cy="34" r="6" fill={C.muted} opacity="0.6" />
    </svg>
  );
}
