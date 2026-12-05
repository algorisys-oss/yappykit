import { C, VIEWBOX } from './kit';

/** A page of text with DRAFT running faintly corner to corner across it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(62 6)">
        <rect width="76" height="92" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        {[12, 20, 28, 36, 44, 52, 60, 68, 76].map((y) => (
          <path d={`M8 ${y} H${y === 76 ? 40 : 68}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.4" />
        ))}
        <text
          x="38"
          y="52"
          fill={C.accent}
          opacity="0.45"
          font-size="20"
          font-weight="800"
          text-anchor="middle"
          transform="rotate(-50 38 46)"
        >
          DRAFT
        </text>
      </g>
    </svg>
  );
}
