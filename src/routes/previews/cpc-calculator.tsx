import { C, MONO, VIEWBOX } from './kit';

/** A budget split into clicks, and the price of one. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="80" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="50" y="50" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>
        $1.25
      </text>
      <text x="50" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        PER CLICK
      </text>
      <g transform="translate(112 26)">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <path
              d={`M${c * 20} ${r * 14} l0 10 l3 -3 l3 5 l2 -1 l-3 -5 l4 0 z`}
              fill={r * 4 + c < 11 ? C.accent : C.accentSoft}
              stroke={C.accent}
              stroke-width="1"
              stroke-linejoin="round"
            />
          )),
        )}
      </g>
    </svg>
  );
}
