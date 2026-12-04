import { C, MONO, VIEWBOX } from './kit';

/** A calendar page, a "+90 days" step, and the page it lands on. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(16 26)">
        <rect x="0" y="0" width="44" height="50" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="0" y="0" width="44" height="12" rx="5" fill={C.accentSoft} />
        <text x="22" y="39" text-anchor="middle" font-family={MONO} font-size="17" font-weight="700" fill={C.muted}>
          4
        </text>
      </g>
      <rect x="70" y="40" width="60" height="22" rx="11" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="100" y="55" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        +90 d
      </text>
      <g transform="translate(140 22)">
        <rect x="0" y="0" width="48" height="56" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <rect x="0" y="0" width="48" height="13" rx="5" fill={C.accent} />
        <text x="24" y="43" text-anchor="middle" font-family={MONO} font-size="19" font-weight="700" fill={C.fg}>
          4
        </text>
      </g>
      <path d="M62 51 H68 M132 51 H138" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}
