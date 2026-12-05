import { C, VIEWBOX } from './kit';

const sheet = (x: number, blank = false) => (
  <g transform={`translate(${x} 30)`}>
    <rect width="30" height="42" rx="3" fill={C.paper} stroke={blank ? C.accent : C.border} stroke-width="2" stroke-dasharray={blank ? '4 3' : undefined} />
    {!blank && (
      <g fill={C.accentSoft}>
        <rect x="6" y="8" width="18" height="3" rx="1.5" />
        <rect x="6" y="15" width="14" height="3" rx="1.5" />
        <rect x="6" y="22" width="16" height="3" rx="1.5" />
      </g>
    )}
  </g>
);

/** A row of pages with one empty sheet found among them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {sheet(16)}
      {sheet(56)}
      {sheet(96, true)}
      {sheet(136)}
      <circle cx="119" cy="45" r="13" fill="none" stroke={C.fg} stroke-width="2.5" />
      <path d="M128 55 L140 67" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      <path d="M102 84 L110 92 L124 78" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
