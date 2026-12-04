import { C, VIEWBOX, MONO } from './kit';

/** Viewfinder corners around a QR code, and the link it holds shown, not opened. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g fill="none" stroke={C.accent} stroke-width="4" stroke-linecap="round">
        <path d="M14 26 v-12 h12" />
        <path d="M74 14 h12 v12" />
        <path d="M86 78 v12 h-12" />
        <path d="M26 90 h-12 v-12" />
      </g>
      <g transform="translate(26 26)">
        <rect x="0" y="0" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="34" y="0" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="0" y="34" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="22" y="22" width="5" height="5" fill={C.fg} />
        <rect x="34" y="34" width="5" height="5" fill={C.fg} />
        <rect x="42" y="42" width="5" height="5" fill={C.fg} />
      </g>
      <line x1="10" y1="52" x2="90" y2="52" stroke={C.accent} stroke-width="2" opacity="0.6" />
      <rect x="102" y="38" width="88" height="28" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="110" y="56" font-family={MONO} font-size="10" fill={C.fg}>
        site.com
      </text>
      <circle cx="176" cy="52" r="7" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="175" y="47" width="2" height="6" fill={C.accent} />
      <rect x="175" y="55" width="2" height="2" fill={C.accent} />
    </svg>
  );
}
