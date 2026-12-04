import { C, MONO, VIEWBOX } from './kit';

/** log base 10 of 1000 is 3, beside the flattening curve of a logarithm. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="96" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-weight="700">
        <text x="20" y="52" font-size="15" fill={C.fg}>log</text>
        <text x="50" y="58" font-size="9" fill={C.muted}>10</text>
        <text x="62" y="52" font-size="11" fill={C.fg}>1000</text>
        <text x="58" y="80" text-anchor="middle" font-size="14" fill={C.accent}>= 3</text>
      </g>
      <rect x="114" y="12" width="76" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M122 84 H184 M122 84 V20" stroke={C.border} stroke-width="1.5" />
      <path d="M124 82 C127 50 140 38 182 30" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
