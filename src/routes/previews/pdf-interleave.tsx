import { C, VIEWBOX } from './kit';

const sheet = (x: number, y: number, label: string, front: boolean) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="20" height="26" rx="3" fill={front ? C.accentSoft : C.paper} stroke={front ? C.accent : C.muted} stroke-width="2" />
    <text x="10" y="17" fill={C.fg} font-size="8" font-weight="700" text-anchor="middle">{label}</text>
  </g>
);

/** A file of fronts and a file of backs, zipped into one: front, back, front, back. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(10, 10, 'F1', true)}
      {sheet(34, 10, 'F2', true)}
      {sheet(10, 68, 'B1', false)}
      {sheet(34, 68, 'B2', false)}
      <path d="M62 23 L84 46 M62 81 L84 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      {sheet(92, 39, 'F1', true)}
      {sheet(116, 39, 'B1', false)}
      {sheet(140, 39, 'F2', true)}
      {sheet(164, 39, 'B2', false)}
    </svg>
  );
}
