import { C, MONO, VIEWBOX } from './kit';

/** A line of Markdown turned into its HTML tags. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="12" y="12" width="176" height="28" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="22" y="30" fill={C.fg}>## Setup *now*</text>
        <path d="M100 44 v10 m-3.5 -3.5 l3.5 3.5 l3.5 -3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="12" y="58" width="176" height="34" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="20" y="79" fill={C.accent}>&lt;h2&gt;</text>
        <text x="50" y="79" fill={C.fg}>Setup</text>
        <text x="86" y="79" fill={C.accent}>&lt;em&gt;</text>
        <text x="116" y="79" fill={C.fg}>now</text>
        <text x="138" y="79" fill={C.accent}>&lt;/…&gt;</text>
      </g>
    </svg>
  );
}
