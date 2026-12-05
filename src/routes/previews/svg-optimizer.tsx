import { C, MONO, VIEWBOX } from './kit';

/** The same picture before and after, with the file getting smaller. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="14" width="72" height="58" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M26 60 L48 26 L70 60 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="116" y="14" width="72" height="58" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M130 60 L152 26 L174 60 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M90 43 L108 43 M102 37 L108 43 L102 49" stroke={C.muted} stroke-width="2" fill="none" />
      <text x="48" y="90" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>
        8.4 KB
      </text>
      <text x="152" y="90" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.accent}>
        3.1 KB
      </text>
    </svg>
  );
}
