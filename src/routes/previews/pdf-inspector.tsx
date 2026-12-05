import { C, VIEWBOX } from './kit';

/** A page under a magnifier, beside the rows of facts read out of it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 14h42l14 14v62H20z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <path d="M62 14v14h14" fill="none" stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <rect x="28" y="38" width="30" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="48" width="38" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="58" width="24" height="4" rx="2" fill={C.muted} />
      <circle cx="62" cy="66" r="14" fill={C.accentSoft} stroke={C.accent} stroke-width="3" />
      <path d="M72 76l12 12" stroke={C.accent} stroke-width="4" stroke-linecap="round" />
      <rect x="104" y="22" width="28" height="6" rx="2" fill={C.muted} />
      <rect x="140" y="22" width="44" height="6" rx="2" fill={C.fg} />
      <rect x="104" y="38" width="28" height="6" rx="2" fill={C.muted} />
      <rect x="140" y="38" width="30" height="6" rx="2" fill={C.fg} />
      <rect x="104" y="54" width="28" height="6" rx="2" fill={C.muted} />
      <rect x="140" y="54" width="38" height="6" rx="2" fill={C.accent} />
      <rect x="104" y="70" width="28" height="6" rx="2" fill={C.muted} />
      <rect x="140" y="70" width="22" height="6" rx="2" fill={C.fg} />
    </svg>
  );
}
