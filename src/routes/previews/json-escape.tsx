import { C, MONO, VIEWBOX } from './kit';

/** Text with quotes and a line break, written as one JSON string. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="36" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="20" y="25">She said "hi"</text>
        <text x="20" y="38">and left.</text>
      </g>
      <path d="M100 50 v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="62" width="180" height="30" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="20" y="81" fill={C.fg}>
          "She said <tspan fill={C.accent}>\"</tspan>hi<tspan fill={C.accent}>\"\n</tspan>and left."
        </text>
      </g>
    </svg>
  );
}
