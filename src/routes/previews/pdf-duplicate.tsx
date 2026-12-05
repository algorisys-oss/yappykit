import { C, VIEWBOX, MONO } from './kit';

const sheet = (x: number, y: number, on = false) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="30" height="42" rx="3" fill={C.paper} stroke={on ? C.accent : C.border} stroke-width="2" />
    <rect x="6" y="8" width="18" height="3" rx="1.5" fill={on ? C.accent : C.accentSoft} />
    <rect x="6" y="15" width="12" height="3" rx="1.5" fill={C.accentSoft} />
    <text x="15" y="34" fill={C.fg} font-size="9" font-weight="700" text-anchor="middle">1</text>
  </g>
);

/** One page becomes three of the same, ready for one print job. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(28, 30, true)}
      <text x="86" y="56" fill={C.accent} font-size="16" font-weight="700" font-family={MONO} text-anchor="middle">×3</text>
      {sheet(118, 22, true)}
      {sheet(130, 30, true)}
      {sheet(142, 38, true)}
    </svg>
  );
}
