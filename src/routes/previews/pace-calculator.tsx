import { C, MONO, VIEWBOX } from './kit';

/** A running track and the pace that a 25-minute 5K works out to. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="20" width="96" height="64" rx="32" fill="none" stroke={C.border} stroke-width="8" />
      <rect x="10" y="20" width="96" height="64" rx="32" fill="none" stroke={C.accent} stroke-width="3" stroke-dasharray="120 400" stroke-linecap="round" />
      <text x="58" y="49" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        5K
      </text>
      <text x="58" y="63" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.muted}>
        25:00
      </text>
      <rect x="118" y="20" width="72" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="154" y="39" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        5:00 /km
      </text>
      <rect x="118" y="56" width="72" height="28" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="154" y="75" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        8:03 /mi
      </text>
    </svg>
  );
}
