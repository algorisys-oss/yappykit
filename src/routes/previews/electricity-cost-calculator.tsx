import { C, VIEWBOX } from './kit';

/** A plug and the running cost it adds up to, by day, month and year. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="34" width="40" height="32" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M34 34 V22 M50 34 V22" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      <path d="M42 66 V80 Q42 90 56 90 H76" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M45 40 L37 52 H45 L40 62 L50 48 H42 Z" fill={C.accent} />
      <path d="M92 90 H184" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="100" y="80" width="20" height="10" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="130" y="56" width="20" height="34" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="160" y="16" width="20" height="74" rx="2" fill={C.accent} />
    </svg>
  );
}
