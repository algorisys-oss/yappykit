import { C, MONO, VIEWBOX } from './kit';

/** 2 to the 10th, and the curve a power climbs. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="84" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-weight="700">
        <text x="40" y="50" text-anchor="middle" font-size="22" fill={C.fg}>2</text>
        <text x="58" y="36" text-anchor="middle" font-size="12" fill={C.accent}>10</text>
        <text x="52" y="78" text-anchor="middle" font-size="12" fill={C.accent}>1,024</text>
      </g>
      <rect x="104" y="12" width="86" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M114 82 H182 M114 82 V22" stroke={C.border} stroke-width="1.5" />
      <path d="M116 80 C150 79 166 70 180 24" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
