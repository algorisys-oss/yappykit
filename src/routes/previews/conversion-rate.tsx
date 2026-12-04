import { C, MONO, VIEWBOX } from './kit';

/** A funnel: visitors in at the top, the few who convert out at the bottom. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 22 H96 L66 60 V82 H44 V60 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-linejoin="round" />
      <g fill={C.accent}>
        <circle cx="30" cy="30" r="3" />
        <circle cx="44" cy="30" r="3" />
        <circle cx="58" cy="30" r="3" />
        <circle cx="72" cy="30" r="3" />
        <circle cx="84" cy="30" r="3" />
        <circle cx="55" cy="74" r="3.5" />
      </g>
      <rect x="112" y="22" width="78" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="151" y="50" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>
        2.5%
      </text>
      <text x="151" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        CONVERTED
      </text>
    </svg>
  );
}
