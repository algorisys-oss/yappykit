import { C, MONO, VIEWBOX } from './kit';

/** A landscape picture turned a quarter turn into a portrait one, with the new size. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="30" width="70" height="52" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20 76 L40 52 L52 64 L60 58 L78 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="30" cy="42" r="5" fill={C.accent} />
      <path d="M84 24 A26 26 0 0 1 116 24" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M110 18 L116 24 L109 28" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="126" y="12" width="52" height="70" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M132 18 L156 38 L144 50 L150 58 L132 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="166" cy="24" r="5" fill={C.accent} />
      <text x="152" y="96" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        48 × 64
      </text>
    </svg>
  );
}
