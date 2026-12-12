import { C, VIEWBOX } from './kit';

/** Two overlapping circles of people, the part outside the overlap picked out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="80" cy="52" r="34" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="120" cy="52" r="34" fill="none" stroke={C.muted} stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="64" cy="44" r="6" fill={C.accent} />
      <path d="M54 66 q10 -12 20 0" fill={C.accent} />
      <circle cx="100" cy="44" r="5" fill={C.muted} />
      <circle cx="136" cy="44" r="5" fill={C.muted} />
    </svg>
  );
}
