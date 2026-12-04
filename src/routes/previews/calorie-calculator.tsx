import { C, MONO, VIEWBOX } from './kit';

/** Resting energy as the base of a bar, with the activity on top making up the day's total. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 90 H180" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="40" y="50" width="44" height="40" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="116" y="50" width="44" height="40" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="116" y="22" width="44" height="28" rx="3" fill={C.accent} />
      <text x="62" y="74" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.accent}>BMR</text>
      <text x="138" y="40" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.paper}>×1.55</text>
      <text x="62" y="42" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>1,780</text>
      <text x="138" y="14" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>2,759</text>
    </svg>
  );
}
