import { C, MONO, VIEWBOX } from './kit';

/** Two overlapping sets of divisors: what 12 and 18 share is 6. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="78" cy="52" r="36" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="122" cy="52" r="36" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M100 23.6 A36 36 0 0 1 100 80.4 A36 36 0 0 1 100 23.6 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="11" font-weight="700" text-anchor="middle">
        <text x="64" y="56" fill={C.fg}>12</text>
        <text x="136" y="56" fill={C.fg}>18</text>
        <text x="100" y="56" fill={C.accent}>6</text>
      </g>
    </svg>
  );
}
