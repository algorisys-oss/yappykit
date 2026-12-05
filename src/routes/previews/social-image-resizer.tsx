import { C, VIEWBOX } from './kit';

/** One photo, fitted to three platform shapes at once. */
export function Preview() {
  const photo = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx={x + w * 0.62} cy={y + h * 0.32} r={Math.min(w, h) * 0.12} fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d={`M${x + 3} ${y + h - 3} L${x + w * 0.35} ${y + h * 0.5} L${x + w * 0.6} ${y + h * 0.75} L${x + w * 0.75} ${y + h * 0.6} L${x + w - 3} ${y + h - 3} Z`} fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {photo(8, 24, 64, 56)}
      <path d="M78 52 H90" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M85 47 L91 52 L85 57" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      {photo(98, 16, 52, 28)}
      {photo(98, 52, 34, 34)}
      {photo(160, 12, 32, 58)}
    </svg>
  );
}
