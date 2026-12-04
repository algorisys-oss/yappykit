import { C, MONO, VIEWBOX } from './kit';

/** A birthday cake beside the age split into years, months and days. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(18 20)">
        <rect x="0" y="34" width="60" height="30" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
        <rect x="8" y="18" width="44" height="16" rx="3" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <path d="M30 6 V18" stroke={C.border} stroke-width="3" stroke-linecap="round" />
        <path d="M30 0 C26 4 27 7 30 7 C33 7 34 4 30 0 Z" fill={C.accent} />
        <path d="M2 46 Q10 52 18 46 T34 46 T50 46 T58 46" fill="none" stroke={C.accent} stroke-width="1.5" />
      </g>
      {[
        ['36', 'Y', 26],
        ['4', 'M', 52],
        ['19', 'D', 78],
      ].map(([n, u, y]) => (
        <g>
          <text x="148" y={y} text-anchor="end" font-family={MONO} font-size="16" font-weight="700" fill={C.fg}>
            {n}
          </text>
          <text x="156" y={y} font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
            {u}
          </text>
        </g>
      ))}
    </svg>
  );
}
