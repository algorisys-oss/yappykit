import { C, MONO, VIEWBOX } from './kit';

/** A box with a different radius on each corner, two of them elliptical, with the corner arcs marked. */
export function Preview() {
  // Top left 30 by 30, top right 12, bottom right 40 by 20, bottom left 0.
  const d = 'M82 14 H128 A12 12 0 0 1 140 26 V70 A40 20 0 0 1 100 90 H52 V44 A30 30 0 0 1 82 14 Z';
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d={d} fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="82" cy="44" r="2.5" fill={C.muted} />
      <path d="M82 44 L82 14 M82 44 L52 44" stroke={C.muted} stroke-width="1" stroke-dasharray="2 2" />
      <circle cx="100" cy="70" r="2.5" fill={C.muted} />
      <path d="M100 70 L140 70 M100 70 L100 90" stroke={C.muted} stroke-width="1" stroke-dasharray="2 2" />
      <text x="160" y="28" font-family={MONO} font-size="8" fill={C.muted}>12px</text>
      <text x="148" y="92" font-family={MONO} font-size="8" fill={C.muted}>40/20</text>
    </svg>
  );
}
