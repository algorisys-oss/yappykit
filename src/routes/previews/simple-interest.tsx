import { C, MONO, VIEWBOX } from './kit';

/** The same slice of interest added every year, in a straight line. */
export function Preview() {
  const years = [0, 1, 2, 3, 4];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 88 H120" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      {years.map((y) => (
        <g>
          <rect x={18 + y * 20} y="56" width="14" height="30" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
          {y > 0 && <rect x={18 + y * 20} y={56 - y * 8} width="14" height={y * 8} rx="2" fill={C.accent} />}
        </g>
      ))}
      <rect x="132" y="30" width="58" height="40" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="161" y="54" fill={C.fg} font-size="10" font-weight="700" font-family={MONO} text-anchor="middle">
        P·r·t
      </text>
    </svg>
  );
}
