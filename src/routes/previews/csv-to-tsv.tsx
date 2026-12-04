import { C, MONO, VIEWBOX } from './kit';

/** Comma-separated cells become cells split by tab stops. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="32" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="18" y="32" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        "Lee, Ann"<tspan fill={C.accent}>,</tspan>Lisbon<tspan fill={C.accent}>,</tspan>42
      </text>
      <path d="M100 48 v10 m-5 -5 l5 5 l5 -5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="10" y="62" width="180" height="32" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="18" y="82">Lee, Ann</text>
        <text x="96" y="82">Lisbon</text>
        <text x="156" y="82">42</text>
      </g>
      <g stroke={C.accent} stroke-width="1.5" stroke-linecap="round">
        <path d="M68 79 h20 m-3 -3 l3 3 l-3 3" fill="none" />
        <path d="M134 79 h16 m-3 -3 l3 3 l-3 3" fill="none" />
      </g>
    </svg>
  );
}
