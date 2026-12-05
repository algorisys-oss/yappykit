import { C, VIEWBOX } from './kit';

/** An open page with a small lock badge, beside a printer that is crossed out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="10" width="64" height="84" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="48" y="18" width="34" height="6" rx="3" fill={C.fg} />
      <g fill={C.border}>
        <rect x="48" y="32" width="48" height="4" rx="2" />
        <rect x="48" y="40" width="44" height="4" rx="2" />
        <rect x="48" y="48" width="48" height="4" rx="2" />
        <rect x="48" y="56" width="36" height="4" rx="2" />
      </g>
      <rect x="84" y="70" width="26" height="20" rx="3" fill={C.accent} />
      <path d="M90 70v-5a7 7 0 0 1 14 0v5" stroke={C.accent} stroke-width="3" fill="none" />
      <rect x="132" y="40" width="44" height="26" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="140" y="28" width="28" height="12" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="140" y="58" width="28" height="18" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M126 82l56-58" stroke={C.accent} stroke-width="4" stroke-linecap="round" />
    </svg>
  );
}
