import { C, MONO, VIEWBOX } from './kit';

/** A price tag whose price falls twice: 100, 80, 72. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 22 H70 L84 40 L70 58 H20 Z" fill={C.paper} stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <circle cx="72" cy="40" r="3" fill={C.border} />
      <text x="44" y="44" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.muted}>
        100
      </text>
      <path d="M30 40 H60" stroke={C.muted} stroke-width="1.5" />
      <text x="114" y="34" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>-20%</text>
      <text x="114" y="58" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>-10%</text>
      <path d="M96 40 H132 M96 64 H132" stroke={C.border} stroke-width="1.5" stroke-linecap="round" />
      <rect x="140" y="56" width="46" height="26" rx="5" fill={C.accent} />
      <text x="163" y="73" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.paper}>
        72
      </text>
      <text x="163" y="96" text-anchor="middle" font-size="7" font-weight="700" fill={C.muted}>
        28% OFF
      </text>
    </svg>
  );
}
