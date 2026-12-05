import { C, VIEWBOX, MONO } from './kit';

/** One printed side of a booklet sheet, pages 8 and 1 either side of the fold. */
export function Preview() {
  const half = (x: number, n: number) => (
    <g transform={`translate(${x} 0)`}>
      {[14, 22, 30, 38, 46].map((y) => (
        <path d={`M8 ${y} H${y === 46 ? 28 : 46}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.45" />
      ))}
      <text x="27" y="66" fill={C.accent} font-size="10" font-weight="700" font-family={MONO} text-anchor="middle">
        {n}
      </text>
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(46 14)">
        <rect width="108" height="76" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        <path d="M54 4 V72" stroke={C.accent} stroke-width="1.5" stroke-dasharray="4 3" />
        {half(0, 8)}
        {half(54, 1)}
      </g>
    </svg>
  );
}
