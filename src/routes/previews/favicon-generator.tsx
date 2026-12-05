import { C, VIEWBOX, MONO } from './kit';

/** One picture becoming a browser-tab icon, a home-screen tile and a ZIP of files. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="30" width="44" height="44" rx="6" fill={C.accent} />
      <circle cx="34" cy="52" r="11" fill={C.paper} />
      <path d="M62 52h12m-4-4l4 4-4 4" fill="none" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="82" y="16" width="106" height="30" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <path d="M88 46v-20a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v20z" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <rect x="94" y="29" width="10" height="10" rx="2" fill={C.accent} />
      <rect x="110" y="32" width="30" height="4" rx="2" fill={C.muted} />
      <rect x="84" y="56" width="32" height="32" rx="8" fill={C.accent} />
      <circle cx="100" cy="72" r="8" fill={C.paper} />
      <rect x="126" y="56" width="62" height="32" rx="4" fill={C.paper} stroke={C.fg} stroke-width="1.5" />
      <text x="157" y="76" font-family={MONO} font-size="9" fill={C.muted} text-anchor="middle">
        .zip
      </text>
    </svg>
  );
}
