import { C, VIEWBOX, MONO } from './kit';

/** A short CSV list fanning out into a stack of QR codes. */
function Code(props: { x: number; y: number }) {
  return (
    <g transform={`translate(${props.x} ${props.y})`}>
      <rect width="34" height="34" rx="2" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <rect x="4" y="4" width="9" height="9" fill="none" stroke={C.fg} stroke-width="2" />
      <rect x="21" y="4" width="9" height="9" fill="none" stroke={C.fg} stroke-width="2" />
      <rect x="4" y="21" width="9" height="9" fill="none" stroke={C.fg} stroke-width="2" />
      <rect x="20" y="20" width="4" height="4" fill={C.accent} />
      <rect x="26" y="25" width="4" height="4" fill={C.accent} />
      <rect x="21" y="27" width="3" height="3" fill={C.accent} />
    </g>
  );
}

export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="18" width="62" height="68" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="20" y="32" font-family={MONO} font-size="7" font-weight="700" fill={C.fg}>
        name,url
      </text>
      {[44, 56, 68, 80].map((y) => (
        <rect x="20" y={y - 5} width="46" height="5" rx="2" fill={C.muted} />
      ))}
      <path d="M82 52 h16 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <Code x={150} y={12} />
      <Code x={130} y={30} />
      <Code x={110} y={48} />
      <text x="172" y="98" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>
        .zip
      </text>
    </svg>
  );
}
