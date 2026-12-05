import { C, VIEWBOX } from './kit';

const sheet = (x: number, n: number, on = false) => (
  <g transform={`translate(${x} 40)`}>
    <rect width="30" height="42" rx="3" fill={on ? C.accentSoft : C.paper} stroke={on ? C.accent : C.border} stroke-width="2" />
    <rect x="6" y="8" width="18" height="3" rx="1.5" fill={C.accentSoft} />
    <text x="15" y="32" fill={C.fg} font-size="10" font-weight="700" text-anchor="middle">{n}</text>
  </g>
);

/** Page 3 lifted over pages 1 and 2 to the front. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(24, 3, true)}
      {sheet(64, 1)}
      {sheet(104, 2)}
      {sheet(144, 4)}
      <path d="M122 34 C112 8 52 8 42 32" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M36 26 L42 33 L49 27" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
