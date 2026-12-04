import { C, MONO, VIEWBOX } from './kit';

/** A JSON string full of escapes, read back as plain text. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="20" y="29" fill={C.muted} font-family={MONO} font-size="9" font-weight="700">
        "Caf<tspan fill={C.accent}>é</tspan> open<tspan fill={C.accent}>\n</tspan>9 to 5"
      </text>
      <path d="M100 44 v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="56" width="180" height="38" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="20" y="72">Café open</text>
        <text x="20" y="86">9 to 5</text>
      </g>
    </svg>
  );
}
