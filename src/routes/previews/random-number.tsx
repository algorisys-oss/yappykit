import { C, MONO, VIEWBOX } from './kit';

/** A range from 1 to 100 with one number drawn out of it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 70 H180" stroke={C.border} stroke-width="3" stroke-linecap="round" />
      <circle cx="20" cy="70" r="4" fill={C.muted} />
      <circle cx="180" cy="70" r="4" fill={C.muted} />
      <text x="20" y="90" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>1</text>
      <text x="180" y="90" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>100</text>
      <path d="M128 64 V48" stroke={C.accent} stroke-width="2" />
      <circle cx="128" cy="70" r="5" fill={C.accent} />
      <rect x="106" y="16" width="44" height="30" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="128" y="37" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.fg}>
        68
      </text>
    </svg>
  );
}
