import { C, VIEWBOX } from './kit';

/** A contact card with a face and two lines, and its QR code beside it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="22" width="92" height="60" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="36" cy="46" r="10" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M22 72 a14 10 0 0 1 28 0" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="58" y="40" width="38" height="5" rx="2.5" fill={C.fg} />
      <rect x="58" y="52" width="28" height="5" rx="2.5" fill={C.muted} />
      <rect x="58" y="64" width="32" height="5" rx="2.5" fill={C.border} />
      <g transform="translate(122 22)">
        <rect width="60" height="60" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="7" y="7" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="39" y="7" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="7" y="39" width="14" height="14" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="28" y="28" width="5" height="5" fill={C.accent} />
        <rect x="40" y="40" width="5" height="5" fill={C.accent} />
        <rect x="47" y="47" width="5" height="5" fill={C.accent} />
        <rect x="28" y="9" width="5" height="5" fill={C.accent} />
      </g>
    </svg>
  );
}
