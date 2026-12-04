import { C, MONO, VIEWBOX } from './kit';

/** Two pictures of different sizes joined side by side at the same height. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="18" width="40" height="30" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="30" cy="33" r="7" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="10" y="56" width="30" height="40" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M14 90 L25 70 L36 90 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M60 57 H74" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M69 52 L75 57 L69 62" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="84" y="32" width="106" height="52" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <rect x="88" y="36" width="60" height="44" fill={C.paper} />
      <circle cx="118" cy="58" r="10" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="152" y="36" width="34" height="44" fill={C.paper} />
      <path d="M156 76 L169 50 L182 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <text x="137" y="98" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        same height
      </text>
    </svg>
  );
}
