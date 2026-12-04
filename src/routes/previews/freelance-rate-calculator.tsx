import { C, MONO, VIEWBOX } from './kit';

/** A year's income goal with tax and costs stacked on, divided into an hourly rate. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(20 14)">
        <rect x="0" y="0" width="34" height="14" rx="2" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
        <rect x="0" y="16" width="34" height="20" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
        <rect x="0" y="38" width="34" height="38" rx="2" fill={C.accent} />
      </g>
      <path d="M64 52 h22" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M82 48 l4 4 -4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="96" y="30" width="94" height="44" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="143" y="54" fill={C.accent} font-size="12" font-weight="700" font-family={MONO} text-anchor="middle">
        74.78
      </text>
      <text x="143" y="66" fill={C.muted} font-size="7" font-weight="700" text-anchor="middle">
        / HOUR
      </text>
    </svg>
  );
}
