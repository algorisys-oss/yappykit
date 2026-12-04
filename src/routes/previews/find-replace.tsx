import { C, MONO, VIEWBOX } from './kit';

/** One word found twice in a line, struck out, and the line with its replacement. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="12" y="14" width="176" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="22" y="33" fill={C.fg}>
          the
        </text>
        <text x="48" y="33" fill={C.muted}>
          colour
        </text>
        <path d="M48 29.5 h36" stroke={C.muted} stroke-width="1.6" />
        <text x="92" y="33" fill={C.fg}>
          and
        </text>
        <text x="118" y="33" fill={C.muted}>
          colour
        </text>
        <path d="M118 29.5 h36" stroke={C.muted} stroke-width="1.6" />
        <rect x="12" y="58" width="176" height="30" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="22" y="77" fill={C.fg}>
          the
        </text>
        <rect x="45" y="65" width="36" height="16" rx="3" fill={C.accentSoft} />
        <text x="48" y="77" fill={C.accent}>
          color
        </text>
        <text x="92" y="77" fill={C.fg}>
          and
        </text>
        <rect x="115" y="65" width="36" height="16" rx="3" fill={C.accentSoft} />
        <text x="118" y="77" fill={C.accent}>
          color
        </text>
        <text x="182" y="77" fill={C.muted} font-size="9" text-anchor="end">
          ×2
        </text>
      </g>
    </svg>
  );
}
