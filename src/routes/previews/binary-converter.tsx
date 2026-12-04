import { C, MONO, VIEWBOX } from './kit';

/** Two letters and the bytes that store them, one row of bits each. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="44" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="32" y="62" text-anchor="middle" font-family={MONO} font-size="22" font-weight="700" fill={C.fg}>
        Hi
      </text>
      <path d="M62 52 h12 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="82" y="22" width="108" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="11" font-weight="700">
        <text x="91" y="47" fill={C.fg}>0100</text>
        <text x="122" y="47" fill={C.accent}>1000</text>
        <text x="91" y="69" fill={C.fg}>0110</text>
        <text x="122" y="69" fill={C.accent}>1001</text>
      </g>
      <path d="M156 42 h24 M156 64 h24" stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
