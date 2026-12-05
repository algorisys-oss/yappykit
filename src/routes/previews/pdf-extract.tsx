import { C, VIEWBOX } from './kit';

const sheet = (x: number, y: number, n: number, on = false) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="26" height="36" rx="3" fill={on ? C.accentSoft : C.paper} stroke={on ? C.accent : C.border} stroke-width="2" />
    <rect x="5" y="7" width="16" height="3" rx="1.5" fill={on ? C.accent : C.accentSoft} />
    <text x="13" y="30" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">{n}</text>
  </g>
);

/** Two pages picked out of five, and a new file holding only those two. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(6, 34, 1)}
      {sheet(30, 34, 2, true)}
      {sheet(54, 34, 3)}
      {sheet(78, 34, 4, true)}
      {sheet(102, 34, 5)}
      <path d="M134 52 H146 M141 47 L146 52 L141 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="152" y="18" width="42" height="68" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      {sheet(160, 24, 2, true)}
      {sheet(160, 46, 4, true)}
    </svg>
  );
}
