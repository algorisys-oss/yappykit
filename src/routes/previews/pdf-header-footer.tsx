import { C, VIEWBOX } from './kit';

/** A page with a header line at the top and a footer line at the bottom, three slots each. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(58 8)">
        <rect width="84" height="88" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        <path d="M8 9 H26 M34 9 H50 M64 9 H76" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
        <path d="M8 15 H76" stroke={C.border} stroke-width="1" />
        {[25, 33, 41, 49, 57, 65].map((y) => (
          <path d={`M8 ${y} H${y === 65 ? 50 : 76}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.45" />
        ))}
        <path d="M8 73 H76" stroke={C.border} stroke-width="1" />
        <path d="M8 80 H20 M32 80 H52 M66 80 H76" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      </g>
    </svg>
  );
}
