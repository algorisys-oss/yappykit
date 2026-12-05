import { C, VIEWBOX } from './kit';

const sheet = (x: number, n: number, gone = false) => (
  <g transform={`translate(${x} 34)`} opacity={gone ? 0.5 : 1}>
    <rect width="22" height="32" rx="3" fill={C.paper} stroke={gone ? C.muted : C.border} stroke-width="2" stroke-dasharray={gone ? '3 3' : undefined} />
    <rect x="4" y="6" width="14" height="3" rx="1.5" fill={C.accentSoft} />
    <text x="11" y="25" fill={C.fg} font-size="8" font-weight="700" text-anchor="middle">{n}</text>
    {gone && <path d="M4 4 L18 28 M18 4 L4 28" stroke={C.fg} stroke-width="2" stroke-linecap="round" />}
  </g>
);

/** Four pages with page 3 crossed out, and the three that are left. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(6, 1)}
      {sheet(30, 2)}
      {sheet(54, 3, true)}
      {sheet(78, 4)}
      <path d="M106 50 H118 M113 45 L118 50 L113 55" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      {sheet(126, 1)}
      {sheet(150, 2)}
      {sheet(174, 4)}
    </svg>
  );
}
