import { C, MONO, VIEWBOX } from './kit';

/** A house, the down payment cut off its price, and the monthly payment left to borrow. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 52 L46 24 L78 52" fill="none" stroke={C.accent} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
      <rect x="22" y="50" width="48" height="34" rx="2" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="40" y="64" width="12" height="20" rx="1" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <g transform="translate(96 20)">
        <rect x="0" y="0" width="94" height="14" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
        <rect x="0" y="0" width="19" height="14" rx="3" fill={C.accent} />
        <text x="9.5" y="10" fill={C.paper} font-size="7" font-weight="700" font-family={MONO} text-anchor="middle">
          20%
        </text>
        <rect x="0" y="26" width="94" height="40" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="47" y="48" fill={C.accent} font-size="12" font-weight="700" font-family={MONO} text-anchor="middle">
          2,022
        </text>
        <text x="47" y="60" fill={C.muted} font-size="7" font-weight="700" text-anchor="middle">
          / MONTH
        </text>
      </g>
    </svg>
  );
}
