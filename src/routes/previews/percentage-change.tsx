import { C, MONO, VIEWBOX } from './kit';

/** Two bars, 80 then 100, and the +25% rise between them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 88 H180" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="40" y="40" width="34" height="48" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="126" y="28" width="34" height="60" rx="3" fill={C.accent} />
      <path d="M78 36 Q100 18 120 26" stroke={C.muted} stroke-width="1.5" fill="none" stroke-dasharray="3 2" />
      <path d="M114 22 L121 26 L115 31" stroke={C.muted} stroke-width="1.5" fill="none" stroke-linecap="round" />
      <text x="100" y="16" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        +25%
      </text>
      <text x="57" y="100" text-anchor="middle" font-family={MONO} font-size="8" fill={C.muted}>80</text>
      <text x="143" y="100" text-anchor="middle" font-family={MONO} font-size="8" fill={C.muted}>100</text>
    </svg>
  );
}
