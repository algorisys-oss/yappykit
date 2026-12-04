import { C, MONO, VIEWBOX } from './kit';

/** One wide panorama cut into three numbered tiles that sit apart. */
export function Preview() {
  const tiles = [0, 1, 2];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="8" width="180" height="40" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M16 44 L50 20 L80 36 L110 16 L150 38 L184 22 V44 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M70 8 V48 M130 8 V48" stroke={C.accent} stroke-width="1.5" stroke-dasharray="3 3" />
      {tiles.map((i) => (
        <g>
          <rect x={12 + i * 62} y="58" width="54" height="38" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
          <text x={39 + i * 62} y="81" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
