import { C, VIEWBOX, MONO } from './kit';

/** Four numbered pages on one sheet, two across and two down. */
export function Preview() {
  const cell = (x: number, y: number, n: number) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="30" height="38" rx="2" fill={C.paper} stroke={C.border} stroke-width="1.2" />
      {[8, 13, 18].map((yy) => (
        <path d={`M5 ${yy} H25`} stroke={C.muted} stroke-width="1.5" stroke-linecap="round" opacity="0.5" />
      ))}
      <text x="15" y="32" fill={C.accent} font-size="8" font-weight="700" font-family={MONO} text-anchor="middle">
        {n}
      </text>
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="66" y="4" width="76" height="96" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      {cell(71, 9, 1)}
      {cell(107, 9, 2)}
      {cell(71, 55, 3)}
      {cell(107, 55, 4)}
    </svg>
  );
}
