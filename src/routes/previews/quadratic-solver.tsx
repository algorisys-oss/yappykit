import { C, MONO, VIEWBOX } from './kit';

/** A parabola crossing the x-axis at its two roots. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M16 62 H184 M100 10 V96" stroke={C.border} stroke-width="1.5" />
      <path d="M40 14 Q100 128 160 14" fill="none" stroke={C.accent} stroke-width="2.5" />
      <circle cx="62" cy="62" r="4" fill={C.paper} stroke={C.accent} stroke-width="2.5" />
      <circle cx="138" cy="62" r="4" fill={C.paper} stroke={C.accent} stroke-width="2.5" />
      <text x="62" y="80" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>2</text>
      <text x="138" y="80" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>3</text>
      <text x="12" y="98" font-family={MONO} font-size="10" fill={C.muted}>x² − 5x + 6</text>
    </svg>
  );
}
