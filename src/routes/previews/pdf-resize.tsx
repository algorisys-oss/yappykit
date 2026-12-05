import { C, VIEWBOX } from './kit';

/** A tall page scaled down, centred, onto a slightly different sheet, with its scale. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(40 12)">
        <rect width="56" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        {[12, 20, 28, 36, 44].map((y) => (
          <path d={`M7 ${y} H${y === 44 ? 30 : 49}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.5" />
        ))}
      </g>
      <path d="M104 52 H118 M113 47 L118 52 L113 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <g transform="translate(126 16)">
        <rect width="58" height="72" rx="3" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
        <rect x="4" y="1.5" width="50" height="69" fill="none" stroke={C.border} stroke-dasharray="3 2" />
        {[11, 18, 25, 32, 39].map((y) => (
          <path d={`M10 ${y} H${y === 39 ? 30 : 48}`} stroke={C.muted} stroke-width="1.8" stroke-linecap="round" opacity="0.5" />
        ))}
        <text x="29" y="62" fill={C.accent} font-size="9" font-weight="700" text-anchor="middle">
          94%
        </text>
      </g>
    </svg>
  );
}
