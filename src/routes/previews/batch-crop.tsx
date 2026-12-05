import { C, VIEWBOX } from './kit';

/** Wide pictures with a square crop frame on each, and the squares that come out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="70" height="38" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="26" y="12" width="38" height="38" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      <rect x="10" y="56" width="70" height="38" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="26" y="56" width="38" height="38" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      <path d="M92 52 H114" stroke={C.muted} stroke-width="2" />
      <path d="M108 46 L114 52 L108 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="128" y="12" width="38" height="38" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="128" y="56" width="38" height="38" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="147" cy="31" r="6" fill={C.accent} />
      <circle cx="147" cy="75" r="6" fill={C.accent} />
    </svg>
  );
}
