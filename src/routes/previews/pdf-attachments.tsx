import { C, VIEWBOX } from './kit';

/** A page with a paperclip, and the files that come out of it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="14" width="56" height="76" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="28" y="30" width="34" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="40" width="28" height="4" rx="2" fill={C.muted} />
      <path d="M66 10v30a8 8 0 0 1-16 0V18a5 5 0 0 1 10 0v20" fill="none" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M84 52h16m-6-6 6 6-6 6" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="112" y="20" width="72" height="18" rx="3" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <rect x="112" y="44" width="72" height="18" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="112" y="68" width="72" height="18" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="120" y="27" width="38" height="4" rx="2" fill={C.fg} />
      <rect x="120" y="51" width="30" height="4" rx="2" fill={C.fg} />
      <rect x="120" y="75" width="44" height="4" rx="2" fill={C.fg} />
    </svg>
  );
}
