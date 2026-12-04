import { C, VIEWBOX } from './kit';

/** One photo, in colour on the left and in greys on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="14" width="152" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="62" cy="38" r="10" fill={C.accent} />
      <path d="M26 88 L62 54 L84 72 L98 62 L100 88 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <circle cx="138" cy="38" r="10" fill={C.muted} />
      <path d="M100 88 L100 62 L114 54 L138 72 L174 50 L174 88 Z" fill={C.border} stroke={C.fg} stroke-width="1.5" opacity="0.8" />
      <path d="M100 12 V92" stroke={C.fg} stroke-width="2" stroke-dasharray="4 3" />
    </svg>
  );
}
