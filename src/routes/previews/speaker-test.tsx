import { C, VIEWBOX, MONO } from './kit';

/** Two speakers, sound coming from the left one. */
function Speaker(props: { x: number }) {
  return (
    <g transform={`translate(${props.x} 20)`}>
      <rect width="40" height="64" rx="5" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <circle cx="20" cy="18" r="7" fill={C.muted} />
      <circle cx="20" cy="44" r="13" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
    </g>
  );
}

export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <Speaker x={30} />
      <Speaker x={130} />
      <path d="M78 40 q8 12 0 24 M88 34 q12 18 0 36" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <text x="50" y="98" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>
        L
      </text>
      <text x="150" y="98" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        R
      </text>
    </svg>
  );
}
