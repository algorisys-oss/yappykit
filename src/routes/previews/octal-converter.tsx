import { C, MONO, VIEWBOX } from './kit';

/** Two letters and their bytes in octal, three digits each. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="44" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="32" y="62" text-anchor="middle" font-family={MONO} font-size="22" font-weight="700" fill={C.fg}>
        Hi
      </text>
      <path d="M62 52 h12 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="82" y="22" width="108" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="18" font-weight="700">
        <text x="98" y="59" fill={C.fg}>110</text>
        <text x="142" y="59" fill={C.accent}>151</text>
      </g>
      <text x="136" y="74" text-anchor="middle" font-size="7" font-weight="700" fill={C.muted}>
        BASE 8
      </text>
    </svg>
  );
}
