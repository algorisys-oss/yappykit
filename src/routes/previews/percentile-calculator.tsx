import { C, MONO, VIEWBOX } from './kit';

/** A box plot: whiskers, the box from Q1 to Q3, the median, and one outlier past the fence. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M24 46 h32 M112 46 h34 M24 36 v20 M146 36 v20" stroke={C.fg} stroke-width="2" stroke-linecap="round" />
      <rect x="56" y="30" width="56" height="32" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M78 30 v32" stroke={C.accent} stroke-width="2.5" />
      <circle cx="174" cy="46" r="4" fill="none" stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700" text-anchor="middle">
        <text x="56" y="80" fill={C.muted}>Q1</text>
        <text x="78" y="80" fill={C.fg}>Q2</text>
        <text x="112" y="80" fill={C.muted}>Q3</text>
        <text x="84" y="25" fill={C.accent}>IQR</text>
        <text x="174" y="80" fill={C.muted}>out</text>
      </g>
    </svg>
  );
}
