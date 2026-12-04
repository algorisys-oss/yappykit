import { C, VIEWBOX, MONO } from './kit';

/** One picture packed into a single .ico at three sizes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="28" width="48" height="48" rx="8" fill={C.accent} stroke={C.fg} stroke-width="2" />
      <circle cx="40" cy="52" r="12" fill={C.paper} />
      <path d="M72 52h14m-5-5l5 5-5 5" fill="none" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="96" y="20" width="88" height="64" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="104" y="44" width="12" height="12" rx="2" fill={C.accent} />
      <rect x="122" y="38" width="20" height="20" rx="3" fill={C.accent} />
      <rect x="148" y="32" width="28" height="28" rx="4" fill={C.accent} />
      <text x="140" y="76" font-family={MONO} font-size="9" fill={C.muted} text-anchor="middle">
        .ico
      </text>
    </svg>
  );
}
