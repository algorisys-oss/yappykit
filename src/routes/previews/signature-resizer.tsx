import { C, VIEWBOX, MONO } from './kit';

/** A signature on grey paper becoming a small white 140 x 60 frame. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="20" width="72" height="54" rx="4" fill={C.border} />
      <path d="M20 54 c6 -18 12 -18 14 -4 s6 10 10 -6 s8 -4 10 6 s10 -2 16 -8" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <path d="M94 47 h18 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="122" y="30" width="64" height="30" rx="2" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M128 50 c3 -10 6 -10 7 -2 s3 5 5 -3 s4 -2 5 3 s5 -1 8 -4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <text x="154" y="78" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        140 × 60
      </text>
      <text x="154" y="92" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.accent}>
        10–20 KB
      </text>
    </svg>
  );
}
