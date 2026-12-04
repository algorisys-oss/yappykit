import { C, MONO, VIEWBOX } from './kit';

/** 91 split into its prime factors, 7 and 13. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M100 38 L66 66 M100 38 L134 66" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="76" y="12" width="48" height="28" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="100" y="31" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        91
      </text>
      <circle cx="66" cy="76" r="16" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="134" cy="76" r="16" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="12" font-weight="700" fill={C.accent} text-anchor="middle">
        <text x="66" y="80">7</text>
        <text x="134" y="80">13</text>
        <text x="100" y="80" fill={C.muted}>×</text>
      </g>
    </svg>
  );
}
