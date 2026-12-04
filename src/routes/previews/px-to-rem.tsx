import { C, MONO, VIEWBOX } from './kit';

/** 24px on the left, 1.5rem on the right, an arrow both ways between them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="30" width="70" height="40" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="47" y="56" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.fg}>
        24px
      </text>
      <path d="M90 44 h20 M104 38 l6 6 -6 6 M90 56 h20 M96 50 l-6 6 6 6" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="118" y="30" width="70" height="40" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="153" y="56" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.accent}>
        1.5rem
      </text>
      <text x="100" y="90" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        root 16px
      </text>
    </svg>
  );
}
