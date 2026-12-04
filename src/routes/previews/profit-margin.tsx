import { C, MONO, VIEWBOX } from './kit';

/** One price split into cost and the profit kept from it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="42" width="168" height="24" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="18" y="44" width="122" height="20" rx="4" fill={C.accentSoft} />
      <rect x="140" y="44" width="42" height="20" rx="4" fill={C.accent} />
      <path d="M140 36 V72" stroke={C.fg} stroke-width="1.5" stroke-dasharray="2 2" />
      <text x="161" y="88" fill={C.accent} font-size="11" font-weight="700" font-family={MONO} text-anchor="middle">
        25%
      </text>
      <rect x="18" y="80" width="60" height="5" rx="2.5" fill={C.muted} opacity="0.45" />
    </svg>
  );
}
