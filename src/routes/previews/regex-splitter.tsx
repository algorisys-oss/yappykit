import { C, MONO, VIEWBOX } from './kit';

/** One line with mixed separators, cut into a list of pieces. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="18" y="27" fill={C.fg}>fig</text>
        <text x="38" y="27" fill={C.accent}>,</text>
        <text x="48" y="27" fill={C.fg}>pear</text>
        <text x="74" y="27" fill={C.accent}>;</text>
        <text x="84" y="27" fill={C.fg}>plum</text>
        <text x="110" y="27" fill={C.accent}>|</text>
        <text x="120" y="27" fill={C.fg}>kiwi</text>
      </g>
      <path d="M100 38 v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="50" width="180" height="44" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="22" y="67">fig</text>
        <text x="22" y="85">pear</text>
        <text x="110" y="67">plum</text>
        <text x="110" y="85">kiwi</text>
      </g>
    </svg>
  );
}
