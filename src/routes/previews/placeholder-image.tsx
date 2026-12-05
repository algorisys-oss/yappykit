import { C, VIEWBOX, MONO } from './kit';

/** Grey boxes of different sizes, each labelled with its own size. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="14" width="104" height="60" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <text x="64" y="47" font-family={MONO} font-size="10" fill={C.fg} text-anchor="middle">
        640 × 360
      </text>
      <rect x="126" y="14" width="62" height="62" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <text x="157" y="48" font-family={MONO} font-size="8" fill={C.fg} text-anchor="middle">
        400 × 400
      </text>
      <rect x="12" y="82" width="176" height="14" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <text x="100" y="92" font-family={MONO} font-size="7" fill={C.fg} text-anchor="middle">
        728 × 90
      </text>
    </svg>
  );
}
