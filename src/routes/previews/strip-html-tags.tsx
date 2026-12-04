import { C, MONO, VIEWBOX } from './kit';

/** Tags crossed out of a line of HTML, leaving only its words. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="12" y="12" width="176" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="20" y="33" fill={C.muted}>&lt;p&gt;</text>
        <path d="M20 29.5 h22" stroke={C.muted} stroke-width="1.6" />
        <text x="46" y="33" fill={C.fg}>Hello</text>
        <text x="80" y="33" fill={C.muted}>&lt;b&gt;</text>
        <path d="M80 29.5 h22" stroke={C.muted} stroke-width="1.6" />
        <text x="106" y="33" fill={C.fg}>world</text>
        <text x="140" y="33" fill={C.muted}>&lt;/b&gt;</text>
        <path d="M140 29.5 h28" stroke={C.muted} stroke-width="1.6" />
        <rect x="12" y="58" width="176" height="34" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="22" y="79" fill={C.fg}>Hello world</text>
      </g>
    </svg>
  );
}
