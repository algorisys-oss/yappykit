import { C, VIEWBOX, MONO } from './kit';

/** A thumb print's ridges inside a square crop, with the form's size beside it. */
export function Preview() {
  const rings = [30, 25, 20, 15, 10, 5];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="76" height="76" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      {rings.map((r) => <ellipse cx="68" cy="54" rx={r * 0.8} ry={r} fill="none" stroke={C.accent} stroke-width="2.4" opacity="0.85" />)}
      <rect x="30" y="14" width="76" height="76" rx="3" fill="none" stroke={C.fg} stroke-width="1.5" stroke-dasharray="4 3" />
      <text x="146" y="48" text-anchor="middle" font-family={MONO} font-size="12" fill={C.fg}>240×240</text>
      <text x="146" y="66" text-anchor="middle" font-family={MONO} font-size="11" fill={C.muted}>20–50 KB</text>
    </svg>
  );
}
