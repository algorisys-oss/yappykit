import { C, MONO, VIEWBOX } from './kit';

/** Indented JSON squeezed onto one line, with the bytes saved. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="84" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700" fill={C.muted}>
        <text x="18" y="28">{'{'}</text>
        <text x="28" y="42">"a": 1,</text>
        <text x="28" y="56">"b": [</text>
        <text x="38" y="70">2, 3</text>
        <text x="28" y="84">]{'}'}</text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M100 52 h12" />
        <path d="M107 47 l5 5 l-5 5" />
      </g>
      <rect x="118" y="38" width="72" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="124" y="56" fill={C.accent} font-family={MONO} font-size="7.5" font-weight="700">
        {'{"a":1,"b":[2,3]}'}
      </text>
      <rect x="130" y="74" width="48" height="16" rx="8" fill={C.accent} />
      <text x="154" y="85" fill={C.paper} font-size="9" font-weight="700" text-anchor="middle">
        −41%
      </text>
    </svg>
  );
}
