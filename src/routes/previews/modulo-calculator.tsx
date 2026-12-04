import { C, MONO, VIEWBOX } from './kit';

/** -7 mod 3 the two ways: -1 as a remainder, 2 as a modulo. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="70" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="45" y="58" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        -7 % 3
      </text>
      <rect x="88" y="14" width="102" height="36" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="88" y="56" width="102" height="36" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="96" y="36" fill={C.muted}>C, JS</text>
        <text x="182" y="37" text-anchor="end" font-size="13" fill={C.fg}>-1</text>
        <text x="96" y="78" fill={C.muted}>Python</text>
        <text x="182" y="79" text-anchor="end" font-size="13" fill={C.accent}>2</text>
      </g>
    </svg>
  );
}
