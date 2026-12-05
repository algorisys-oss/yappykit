import { C, VIEWBOX } from './kit';

/** Sideways pictures turned upright, with the turn and mirror marks between. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="44" height="32" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="16" y="60" width="44" height="32" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M18 30 V46 L32 38 Z" fill={C.accentSoft} stroke={C.muted} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M86 36 A18 18 0 1 1 82 62" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M78 56 L82 63 L89 60" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M100 18 V86" stroke={C.muted} stroke-width="1.5" stroke-dasharray="3 3" />
      <rect x="140" y="12" width="32" height="44" rx="3" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="146" y="50" width="32" height="44" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M154 62 H170 L162 76 Z" fill={C.accent} />
    </svg>
  );
}
