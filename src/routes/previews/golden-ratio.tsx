import { C, MONO, VIEWBOX } from './kit';

/** A golden rectangle split into a square and a smaller golden rectangle, with its spiral. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="12" width="129.4" height="80" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="30" y="12" width="80" height="80" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M110 42.6 H159.4 M140.5 42.6 V92" stroke={C.accent} stroke-width="1" />
      <path d="M30 92 A80 80 0 0 1 110 12 A49.4 49.4 0 0 1 159.4 61.4 A30.6 30.6 0 0 1 128.8 92" stroke={C.accent} stroke-width="2.5" fill="none" />
      <text x="180" y="56" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>
        φ
      </text>
    </svg>
  );
}
