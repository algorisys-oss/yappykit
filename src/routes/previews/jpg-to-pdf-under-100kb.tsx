import { C, VIEWBOX, MONO } from './kit';

/** Two photos becoming one small PDF page, with the limit it fits. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="36" width="44" height="32" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <rect x="26" y="26" width="44" height="32" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <circle cx="38" cy="36" r="4" fill={C.accent} />
      <path d="M30 54 L42 43 L50 49 L58 41 L66 54 Z" fill={C.accent} opacity="0.45" />
      <path d="M82 52 h20 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="116" y="22" width="40" height="52" rx="3" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="123" y="30" width="26" height="18" rx="2" fill={C.accentSoft} />
      <rect x="123" y="54" width="26" height="4" rx="1.5" fill={C.muted} />
      <rect x="123" y="62" width="18" height="4" rx="1.5" fill={C.muted} />
      <text x="136" y="92" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        ≤ 100 KB
      </text>
    </svg>
  );
}
