import { C, MONO, VIEWBOX } from './kit';

/** 1994 and its numeral, split into the parts that make it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <text x="100" y="38" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill={C.accent} letter-spacing="2">
        MCMXCIV
      </text>
      <g font-family={MONO} font-size="9" text-anchor="middle" fill={C.muted}>
        <text x="40" y="62">M</text>
        <text x="80" y="62">CM</text>
        <text x="120" y="62">XC</text>
        <text x="160" y="62">IV</text>
        <text x="40" y="74">1000</text>
        <text x="80" y="74">900</text>
        <text x="120" y="74">90</text>
        <text x="160" y="74">4</text>
      </g>
      <text x="100" y="96" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.fg}>
        1994
      </text>
    </svg>
  );
}
