import { C, VIEWBOX } from './kit';

/** The same page before and after: the paper grows on the left, the content stays the same size. */
export function Preview() {
  const content = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      {[12, 20, 28, 36, 44, 52, 60].map((y) => (
        <path d={`M6 ${y} H${y === 60 ? 26 : 42}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.5" />
      ))}
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(30 16)">
        <rect width="48" height="72" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        {content(0)}
      </g>
      <path d="M88 52 H104 M99 47 L104 52 L99 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <g transform="translate(114 16)">
        <rect width="64" height="72" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        <rect x="1.5" y="1.5" width="15" height="69" fill={C.accentSoft} />
        <path d="M16 6 V66" stroke={C.accent} stroke-width="1" stroke-dasharray="3 2" />
        {content(16)}
      </g>
    </svg>
  );
}
