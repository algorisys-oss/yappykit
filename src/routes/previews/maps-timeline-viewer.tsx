import { C, VIEWBOX } from './kit';

/** A day's path traced with no map under it, stops as dots and home as a ring. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M40 76 C60 70 64 40 92 38 S130 60 150 44 S172 22 178 30" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M40 76 C70 86 110 84 128 70 S150 50 150 44" fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="3 3" opacity="0.6" />
      <circle cx="40" cy="76" r="7" fill="none" stroke={C.fg} stroke-width="2.5" />
      <circle cx="92" cy="38" r="3.5" fill={C.fg} />
      <circle cx="150" cy="44" r="3.5" fill={C.fg} />
      <circle cx="178" cy="30" r="3.5" fill={C.fg} />
    </svg>
  );
}
