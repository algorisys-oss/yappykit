import { C, VIEWBOX, MONO } from './kit';

/** A page of text becoming tags: a heading and paragraphs. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="12" width="60" height="80" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="30" y="20" width="34" height="7" rx="3.5" fill={C.fg} />
      <g fill={C.border}>
        <rect x="30" y="34" width="44" height="4" rx="2" />
        <rect x="30" y="42" width="40" height="4" rx="2" />
        <rect x="30" y="56" width="44" height="4" rx="2" />
        <rect x="30" y="64" width="34" height="4" rx="2" />
      </g>
      <path d="M90 52h16" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M102 46l7 6-7 6" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="116" y="12" width="66" height="80" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="122" y="30" fill={C.accent}>&lt;h1&gt;</text>
        <text x="122" y="50" fill={C.muted}>&lt;p&gt;</text>
        <text x="122" y="72" fill={C.muted}>&lt;p&gt;</text>
      </g>
      <rect x="148" y="24" width="26" height="6" rx="3" fill={C.fg} />
      <rect x="142" y="44" width="32" height="4" rx="2" fill={C.border} />
      <rect x="142" y="66" width="28" height="4" rx="2" fill={C.border} />
    </svg>
  );
}
