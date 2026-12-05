import { C, VIEWBOX } from './kit';

const sheet = (x: number, y: number, n: number, odd: boolean) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="22" height="30" rx="3" fill={odd ? C.accentSoft : C.paper} stroke={odd ? C.accent : C.muted} stroke-width="2" />
    <text x="11" y="20" fill={C.fg} font-size="9" font-weight="700" text-anchor="middle">{n}</text>
  </g>
);

/** Pages 1 to 4 sorted into an odd stack and an even stack: one per side of the paper. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {[1, 2, 3, 4].map((n, i) => sheet(8 + i * 26, 37, n, n % 2 === 1))}
      <path d="M114 44 L134 26 M114 60 L134 78" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      {sheet(140, 8, 1, true)}
      {sheet(166, 8, 3, true)}
      {sheet(140, 66, 2, false)}
      {sheet(166, 66, 4, false)}
    </svg>
  );
}
