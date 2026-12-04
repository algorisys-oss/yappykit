import { C, MONO, VIEWBOX } from './kit';

/** Semicolons in, commas out, with the cell that holds a comma quoted. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="32" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="18" y="32" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        Tea<tspan fill={C.accent}>;</tspan>2,80<tspan fill={C.accent}>;</tspan>hot
      </text>
      <path d="M100 48 v10 m-5 -5 l5 5 l5 -5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="10" y="62" width="180" height="32" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="18" y="82" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        Tea<tspan fill={C.accent}>,</tspan>"2,80"<tspan fill={C.accent}>,</tspan>hot
      </text>
    </svg>
  );
}
