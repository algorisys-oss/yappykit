import { C, VIEWBOX, MONO } from './kit';

/** A page with a date stamped in its top-right corner. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(56 8)">
        <rect width="88" height="88" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        <rect x="40" y="6" width="42" height="13" rx="2" fill="none" stroke={C.accent} stroke-width="1.5" />
        <text x="61" y="15.5" fill={C.accent} font-size="6.5" font-weight="700" font-family={MONO} text-anchor="middle">
          2026-12-05
        </text>
        {[30, 38, 46, 54, 62, 70].map((y) => (
          <path d={`M8 ${y} H${y === 70 ? 46 : 80}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.45" />
        ))}
      </g>
    </svg>
  );
}
