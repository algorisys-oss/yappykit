import { C, VIEWBOX } from './kit';

/** A page with a dashed region dragged over it, lifted out as a picture. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="28" y="10" width="64" height="84" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="36" y="18" width="34" height="6" rx="3" fill={C.fg} />
      <g fill={C.border}>
        <rect x="36" y="30" width="48" height="4" rx="2" />
        <rect x="36" y="76" width="44" height="4" rx="2" />
        <rect x="36" y="84" width="36" height="4" rx="2" />
      </g>
      <rect x="40" y="42" width="30" height="24" rx="2" fill={C.accentSoft} />
      <path d="M44 62l8-9 6 5 8-8" stroke={C.accent} stroke-width="2" fill="none" />
      <rect x="35" y="38" width="42" height="32" fill="none" stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      <path d="M100 54h20" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M116 48l7 6-7 6" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="132" y="30" width="48" height="40" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="138" y="36" width="36" height="28" rx="2" fill={C.accentSoft} />
      <path d="M142 60l10-11 7 6 10-10" stroke={C.accent} stroke-width="2.5" fill="none" />
    </svg>
  );
}
