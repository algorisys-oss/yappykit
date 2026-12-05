import { C, MONO, VIEWBOX } from './kit';

/** One GIF fanned out into its separate frames. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="26" width="56" height="52" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <text x="42" y="57" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        GIF
      </text>
      <path d="M78 52h18" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M90 45l8 7-8 7" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <g stroke={C.border} stroke-width="2" fill={C.paper}>
        <rect x="108" y="18" width="34" height="30" rx="3" />
        <rect x="150" y="18" width="34" height="30" rx="3" />
        <rect x="108" y="56" width="34" height="30" rx="3" />
        <rect x="150" y="56" width="34" height="30" rx="3" />
      </g>
      <circle cx="118" cy="33" r="5" fill={C.accent} />
      <circle cx="164" cy="33" r="5" fill={C.accent} />
      <circle cx="122" cy="71" r="5" fill={C.accent} />
      <circle cx="170" cy="71" r="5" fill={C.accent} />
    </svg>
  );
}
