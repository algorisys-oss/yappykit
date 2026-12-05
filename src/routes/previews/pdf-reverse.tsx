import { C, VIEWBOX } from './kit';

const sheet = (x: number, y: number, n: number, on: boolean) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="22" height="30" rx="3" fill={on ? C.accentSoft : C.paper} stroke={on ? C.accent : C.border} stroke-width="2" />
    <text x="11" y="20" fill={C.fg} font-size="9" font-weight="700" text-anchor="middle">{n}</text>
  </g>
);

/** 1 2 3 4 above, 4 3 2 1 below. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {[1, 2, 3, 4].map((n, i) => sheet(46 + i * 28, 8, n, false))}
      <path d="M100 44 V58 M95 53 L100 58 L105 53" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      {[4, 3, 2, 1].map((n, i) => sheet(46 + i * 28, 66, n, true))}
    </svg>
  );
}
