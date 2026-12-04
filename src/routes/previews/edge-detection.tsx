import { C, VIEWBOX } from './kit';

/** A photo, and only its outlines drawn dark on white. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="16" y="22" width="72" height="30" fill={C.accentSoft} />
      <circle cx="38" cy="40" r="8" fill={C.accent} />
      <path d="M16 80 L44 54 L62 68 L88 50 V80 Z" fill={C.muted} opacity="0.6" />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="138" cy="40" r="8" fill="none" stroke={C.fg} stroke-width="1.5" />
      <path d="M116 80 L144 54 L162 68 L188 50" fill="none" stroke={C.fg} stroke-width="1.5" />
    </svg>
  );
}
