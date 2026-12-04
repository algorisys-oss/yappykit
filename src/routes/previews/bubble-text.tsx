import { C, MONO, VIEWBOX } from './kit';

/** Plain letters turned into circled and squared letters. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="30" width="72" height="44" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="44" y="58" fill={C.muted} font-size="15" font-family={MONO} text-anchor="middle">
        Hi
      </text>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M86 52 h16" />
        <path d="M97 47 l5 5 l-5 5" />
      </g>
      <rect x="108" y="22" width="84" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="150" y="60" fill={C.fg} font-size="20" text-anchor="middle">
        ⓗⓘ 🅷🅸
      </text>
    </svg>
  );
}
