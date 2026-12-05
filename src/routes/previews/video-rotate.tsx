import { C, VIEWBOX } from './kit';

/** A sideways frame and the same frame turned upright, with the turn between. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="30" width="64" height="44" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="30" cy="52" r="6" fill={C.muted} />
      <path d="M40 46h28M40 58h20" stroke={C.border} stroke-width="4" stroke-linecap="round" />
      <path d="M88 40a22 22 0 0 1 28 4" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" />
      <path d="M118 36l-1 9-8-3" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="132" y="14" width="44" height="64" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="154" cy="30" r="6" fill={C.accent} />
      <path d="M146 42v26M158 42v18" stroke={C.accentSoft} stroke-width="4" stroke-linecap="round" />
    </svg>
  );
}
