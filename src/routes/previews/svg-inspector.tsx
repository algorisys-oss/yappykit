import { C, MONO, VIEWBOX } from './kit';

/** An SVG under a magnifier, with its colours as swatches and its counts listed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="76" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="22" y="26" width="30" height="30" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="58" cy="62" r="16" fill="none" stroke={C.fg} stroke-width="3" />
      <path d="M69 73 L80 84" stroke={C.fg} stroke-width="5" stroke-linecap="round" />
      <rect x="100" y="16" width="14" height="14" rx="2" fill={C.accent} />
      <rect x="118" y="16" width="14" height="14" rx="2" fill={C.accentSoft} stroke={C.border} />
      <rect x="136" y="16" width="14" height="14" rx="2" fill={C.fg} />
      <text x="100" y="50" font-family={MONO} font-size="9" fill={C.fg}>&lt;path&gt;  12</text>
      <text x="100" y="64" font-family={MONO} font-size="9" fill={C.fg}>&lt;rect&gt;   4</text>
      <text x="100" y="78" font-family={MONO} font-size="9" fill={C.muted}>#logo #bg</text>
      <rect x="100" y="86" width="86" height="6" rx="2" fill={C.border} />
      <rect x="100" y="86" width="52" height="6" rx="2" fill={C.accent} />
    </svg>
  );
}
