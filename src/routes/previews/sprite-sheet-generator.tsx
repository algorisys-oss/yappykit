import { C, VIEWBOX, MONO } from './kit';

/** Separate pictures packed into one sheet, with a CSS offset for one of them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="20" width="22" height="22" rx="4" fill={C.accent} />
      <circle cx="23" cy="64" r="11" fill={C.muted} />
      <path d="M44 52h14m-5-5l5 5-5 5" fill="none" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="68" y="14" width="76" height="76" fill={C.paper} stroke={C.fg} stroke-width="1.5" />
      <rect x="72" y="18" width="32" height="32" rx="4" fill={C.accent} />
      <circle cx="124" cy="34" r="16" fill={C.muted} />
      <rect x="72" y="54" width="32" height="32" rx="16" fill={C.accentSoft} stroke={C.border} />
      <rect x="108" y="54" width="32" height="32" rx="4" fill={C.accentSoft} stroke={C.border} />
      <text x="170" y="40" font-family={MONO} font-size="8" fill={C.muted} text-anchor="middle">
        -4px
      </text>
      <text x="170" y="52" font-family={MONO} font-size="8" fill={C.muted} text-anchor="middle">
        -4px
      </text>
    </svg>
  );
}
