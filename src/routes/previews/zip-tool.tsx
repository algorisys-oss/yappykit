import { C, VIEWBOX } from './kit';

/** An open archive with its zipper, and the entries it lists beside it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="16" width="56" height="72" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M46 16v10h-4v6h4v6h-4v6h4v6h-4v6h4" fill="none" stroke={C.fg} stroke-width="2" />
      <rect x="40" y="56" width="12" height="14" rx="2" fill={C.accent} stroke={C.fg} stroke-width="2" />
      <path d="M80 52h14" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M90 47l5 5-5 5" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="104" y="20" width="80" height="64" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="112" y="30" width="40" height="6" rx="2" fill={C.fg} />
      <rect x="162" y="30" width="14" height="6" rx="2" fill={C.muted} />
      <rect x="112" y="44" width="50" height="6" rx="2" fill={C.fg} />
      <rect x="166" y="44" width="10" height="6" rx="2" fill={C.muted} />
      <rect x="112" y="58" width="32" height="6" rx="2" fill={C.fg} />
      <rect x="162" y="58" width="14" height="6" rx="2" fill={C.muted} />
      <rect x="112" y="72" width="44" height="6" rx="2" fill={C.accent} />
    </svg>
  );
}
