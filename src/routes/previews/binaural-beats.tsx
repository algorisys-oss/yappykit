import { C, MONO, VIEWBOX } from './kit';

/** Headphones with a slightly different tone in each ear. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M58 64 C58 20 142 20 142 64" fill="none" stroke={C.border} stroke-width="4" />
      <rect x="46" y="56" width="20" height="30" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="134" y="56" width="20" height="30" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="28" y="76" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        195
      </text>
      <text x="172" y="76" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        205
      </text>
      <text x="100" y="62" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>
        10 Hz
      </text>
    </svg>
  );
}
