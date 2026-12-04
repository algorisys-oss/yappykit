import { C, MONO, VIEWBOX } from './kit';

/** A bumpy real path between two values, and the one steady rate that links its ends. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 88 H180" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M24 76 L56 58 L84 70 L116 40 L146 48 L176 22" stroke={C.muted} stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M24 76 Q100 62 176 22" stroke={C.accent} stroke-width="2.5" fill="none" stroke-dasharray="5 4" stroke-linecap="round" />
      <circle cx="24" cy="76" r="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <circle cx="176" cy="22" r="4" fill={C.accent} />
      <text x="40" y="30" fill={C.accent} font-size="13" font-weight="700" font-family={MONO}>
        +15%/yr
      </text>
    </svg>
  );
}
