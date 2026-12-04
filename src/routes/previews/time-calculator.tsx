import { C, MONO, VIEWBOX } from './kit';

/** A clock face with an arc swept forward, and the time it lands on. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(58 52)">
        <circle r="38" fill={C.paper} stroke={C.border} stroke-width="2" />
        <path d="M0 -30 A30 30 0 0 1 30 0" fill="none" stroke={C.accent} stroke-width="5" stroke-linecap="round" />
        <path d="M0 0 V-24" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" />
        <path d="M0 0 H22" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
        <circle r="3" fill={C.fg} />
      </g>
      <text x="108" y="44" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        +3h 45m
      </text>
      <rect x="106" y="54" width="76" height="26" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="144" y="72" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        01:15
      </text>
    </svg>
  );
}
