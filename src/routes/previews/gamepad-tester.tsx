import { C, VIEWBOX } from './kit';

/** A controller outline with one face button lit. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M58 30 h84 c18 0 28 14 32 34 c4 20 -2 30 -12 30 c-10 0 -16 -12 -26 -16 h-52 c-10 4 -16 16 -26 16 c-10 0 -16 -10 -12 -30 c4 -20 14 -34 32 -34 z" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <path d="M58 52 h18 M67 43 v18" stroke={C.fg} stroke-width="5" stroke-linecap="round" />
      <circle cx="132" cy="46" r="5" fill={C.muted} />
      <circle cx="144" cy="56" r="5" fill={C.accent} />
      <circle cx="120" cy="56" r="5" fill={C.muted} />
      <circle cx="132" cy="66" r="5" fill={C.muted} />
      <circle cx="86" cy="72" r="8" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <circle cx="114" cy="72" r="8" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
