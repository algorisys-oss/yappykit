import { C, MONO, VIEWBOX } from './kit';

/** A JSONPath query above the two values it picked out of a list. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="22" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="18" y="25" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>
        $..book[?(@.price&lt;10)]
      </text>
      <rect x="10" y="40" width="180" height="56" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="12" y="44" width="176" height="15" fill={C.accentSoft} />
      <rect x="12" y="76" width="176" height="15" fill={C.accentSoft} />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="18" y="55" fill={C.muted}>$..book[0]</text>
        <text x="110" y="55" fill={C.fg}>8.95</text>
        <text x="18" y="71" fill={C.muted}>$..book[1]</text>
        <text x="110" y="71" fill={C.muted}>12.99</text>
        <text x="18" y="87" fill={C.muted}>$..book[2]</text>
        <text x="110" y="87" fill={C.fg}>8.99</text>
      </g>
    </svg>
  );
}
