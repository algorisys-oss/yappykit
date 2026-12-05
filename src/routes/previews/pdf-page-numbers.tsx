import { C, VIEWBOX, MONO } from './kit';

/** Three pages, each with its number at the bottom centre: 1, 2, 3. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <g transform={`translate(${34 + i * 46} 14)`}>
          <rect width="40" height="54" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
          {[10, 17, 24, 31].map((y) => (
            <path d={`M7 ${y} H${y === 31 ? 22 : 33}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.5" />
          ))}
          <text x="20" y="49" fill={C.accent} font-size="8" font-weight="700" font-family={MONO} text-anchor="middle">
            {i + 1}
          </text>
        </g>
      ))}
      <text x="100" y="88" fill={C.fg} opacity="0.6" font-size="8" font-weight="700" text-anchor="middle">
        PAGE 1 OF 3
      </text>
    </svg>
  );
}
