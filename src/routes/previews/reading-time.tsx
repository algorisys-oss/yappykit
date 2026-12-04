import { C, MONO, VIEWBOX } from './kit';

/** A clock face beside the time a text takes, with a slot it fits inside. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="52" cy="52" r="34" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M52 18 A34 34 0 0 1 86 52 L52 52 Z" fill={C.accentSoft} />
      <path d="M52 52 V28 M52 52 H74" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <circle cx="52" cy="52" r="3" fill={C.accent} />
      <text x="146" y="50" fill={C.accent} font-size="20" font-weight="700" font-family={MONO} text-anchor="middle">
        4 min
      </text>
      <rect x="110" y="62" width="72" height="6" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="1" />
      <rect x="110" y="62" width="50" height="6" rx="3" fill={C.accent} />
    </svg>
  );
}
