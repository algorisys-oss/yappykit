import { C, VIEWBOX } from './kit';

/** One photo: as taken on the left, solarized on the right, where the bright sky and sun have folded over to dark. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="14" width="152" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="62" cy="38" r="10" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M26 88 L62 56 L84 72 L100 60 V88 Z" fill={C.muted} />
      <rect x="100" y="15" width="75" height="74" fill={C.fg} opacity="0.85" />
      <circle cx="138" cy="38" r="10" fill={C.fg} stroke={C.paper} stroke-width="2" />
      <path d="M100 88 V60 L116 72 L138 56 L174 84 V88 Z" fill={C.muted} stroke={C.paper} stroke-width="1.5" />
      <path d="M100 12 V92" stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
    </svg>
  );
}
