import { C, MONO, VIEWBOX } from './kit';

/** Ragged, untrimmed rows above; the same rows tidy and square below. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="8" width="180" height="40" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700" fill={C.muted}>
        <text x="18" y="24">name , city ,total</text>
        <text x="18" y="38">{'  Ann ,"Lisbon"'}</text>
      </g>
      <path d="M100 51 v7" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="60" width="180" height="40" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        <text x="18" y="76">name,city,total</text>
        <text x="18" y="90">
          Ann,Lisbon,<tspan fill={C.accent}>·</tspan>
        </text>
      </g>
    </svg>
  );
}
