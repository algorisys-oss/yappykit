import { C, MONO, VIEWBOX } from './kit';

/** A post filling up against a 280 limit, the last stretch over it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="16" width="172" height="44" rx="8" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="26" y="28" width="132" height="5" rx="2.5" fill={C.muted} opacity="0.45" />
      <rect x="26" y="40" width="96" height="5" rx="2.5" fill={C.muted} opacity="0.45" />
      <rect x="14" y="72" width="120" height="8" rx="4" fill={C.accent} />
      <rect x="134" y="72" width="16" height="8" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <path d="M134 66 V86" stroke={C.fg} stroke-width="1.5" stroke-dasharray="2 2" />
      <text x="186" y="80" fill={C.accent} font-size="11" font-weight="700" font-family={MONO} text-anchor="end">
        280
      </text>
    </svg>
  );
}
