import { C, MONO, VIEWBOX } from './kit';

/** Two frames of the same 16:9 shape, one scaled from the other, with the missing side solved. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="40" width="64" height="36" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="46" y="62" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        16:9
      </text>
      <path d="M14 76 L178 92" stroke={C.border} stroke-width="1" stroke-dasharray="3 3" />
      <rect x="90" y="14" width="96" height="54" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="138" y="10" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        1280
      </text>
      <text x="138" y="46" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.accent}>
        × 720
      </text>
    </svg>
  );
}
