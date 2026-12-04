import { C, VIEWBOX } from './kit';

/** Curly quotes on one side, straight ones on the other, with arrows both ways. */
export function Preview() {
  const serif = 'Georgia, serif';
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="22" width="76" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="50" y="66" fill={C.fg} font-size="38" font-family={serif} text-anchor="middle">
        “ ’
      </text>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 44 h14" />
        <path d="M103 39 l5 5 l-5 5" />
        <path d="M107 62 h-14" />
        <path d="M97 57 l-5 5 l5 5" />
      </g>
      <rect x="112" y="22" width="76" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="150" y="66" fill={C.accent} font-size="34" font-family="ui-monospace, monospace" text-anchor="middle">
        " '
      </text>
    </svg>
  );
}
