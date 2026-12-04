import { C, VIEWBOX } from './kit';

/** One picture split by a wipe handle, with the changed patch marked on the right half. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="140" height="76" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M30 78l30-28 22 20 14-12 30 26H30z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <path d="M100 14h65a5 5 0 0 1 5 5v66a5 5 0 0 1-5 5h-65z" fill={C.paper} opacity="0.55" />
      <path d="M100 84l26-22 14 12 30-24v34a5 5 0 0 1-5 5h-65z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <rect x="138" y="26" width="18" height="14" fill="none" stroke={C.accent} stroke-width="3" />
      <line x1="100" y1="8" x2="100" y2="96" stroke={C.accent} stroke-width="3" />
      <circle cx="100" cy="52" r="9" fill={C.paper} stroke={C.accent} stroke-width="3" />
      <path d="M96 52l-3 0M104 52l3 0" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}
