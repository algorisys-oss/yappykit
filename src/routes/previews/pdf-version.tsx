import { C, VIEWBOX, MONO } from './kit';

/** The header line every PDF starts with, and the version read from it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="112" height="28" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <text x="24" y="39" font-family={MONO} font-size="13" fill={C.fg}>%PDF-1.7</text>
      <rect x="14" y="58" width="80" height="6" rx="2" fill={C.muted} />
      <rect x="14" y="72" width="64" height="6" rx="2" fill={C.muted} />
      <rect x="138" y="20" width="48" height="64" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="162" y="60" text-anchor="middle" font-family={MONO} font-size="20" font-weight="700" fill={C.accent}>1.7</text>
    </svg>
  );
}
