import { C, VIEWBOX } from './kit';

/** A photo with a location pin on it, and the rows of fields read out of it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="18" width="78" height="66" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M16 72l22-22 16 16 12-10 28 22v6H16z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <circle cx="74" cy="34" r="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M44 20c-7 0-12 5-12 11 0 9 12 20 12 20s12-11 12-20c0-6-5-11-12-11z" fill={C.accent} stroke={C.fg} stroke-width="2" />
      <circle cx="44" cy="31" r="4" fill={C.paper} />
      <rect x="108" y="24" width="76" height="10" rx="3" fill={C.accent} />
      <rect x="108" y="42" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="144" y="42" width="40" height="6" rx="2" fill={C.fg} />
      <rect x="108" y="56" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="144" y="56" width="32" height="6" rx="2" fill={C.fg} />
      <rect x="108" y="70" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="144" y="70" width="24" height="6" rx="2" fill={C.fg} />
    </svg>
  );
}
