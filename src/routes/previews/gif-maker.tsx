import { C, MONO, VIEWBOX } from './kit';

/** Three pictures in a row joining into one looping GIF. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g stroke={C.border} stroke-width="2" fill={C.paper}>
        <rect x="12" y="22" width="30" height="26" rx="3" />
        <rect x="12" y="56" width="30" height="26" rx="3" />
        <rect x="50" y="39" width="30" height="26" rx="3" />
      </g>
      <circle cx="27" cy="35" r="6" fill={C.muted} />
      <rect x="20" y="64" width="14" height="12" fill={C.accentSoft} />
      <path d="M56 59l8-10 8 10z" fill={C.muted} />
      <path d="M90 52h22" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M106 45l8 7-8 7" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="24" width="62" height="56" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M140 66a14 14 0 1 1 18 0" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" />
      <path d="M158 60v7h-7" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <text x="155" y="46" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        GIF
      </text>
    </svg>
  );
}
