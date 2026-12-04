import { C, MONO, VIEWBOX } from './kit';

/** Spreadsheet cells split by tabs become one CSV line, quoted where needed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="32" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M72 14 v28 M132 14 v28" stroke={C.border} stroke-width="1.5" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="18" y="32">Lee, Ann</text>
        <text x="80" y="32">Lisbon</text>
        <text x="140" y="32">42</text>
      </g>
      <path d="M100 48 v10 m-5 -5 l5 5 l5 -5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="10" y="62" width="180" height="32" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="18" y="82" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <tspan fill={C.accent}>"</tspan>Lee, Ann<tspan fill={C.accent}>"</tspan>,Lisbon,42
      </text>
    </svg>
  );
}
