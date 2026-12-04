import { C, MONO, VIEWBOX } from './kit';

/** A word in script and bold maths letters, turned back into ordinary letters. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="22" width="80" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="48" y="48" fill={C.fg} font-size="15" text-anchor="middle">
        𝓗𝓲 𝐲𝐨𝐮
      </text>
      <text x="48" y="70" fill={C.muted} font-size="13" text-anchor="middle">
        ⓗⓘ
      </text>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 52 h14" />
        <path d="M103 47 l5 5 l-5 5" />
      </g>
      <rect x="112" y="22" width="80" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="152" y="48" fill={C.accent} font-size="13" font-weight="700" font-family={MONO} text-anchor="middle">
        Hi you
      </text>
      <text x="152" y="70" fill={C.accent} font-size="13" font-weight="700" font-family={MONO} text-anchor="middle">
        hi
      </text>
    </svg>
  );
}
