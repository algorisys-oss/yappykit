import { C, MONO, VIEWBOX } from './kit';

/** 25! with its long exact value running off the card. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="56" height="60" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="38" y="60" text-anchor="middle" font-family={MONO} font-size="20" font-weight="700" fill={C.accent}>
        25!
      </text>
      <rect x="74" y="22" width="116" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="82" y="40">155112100433</text>
        <text x="82" y="54">309859840000</text>
        <text x="82" y="68">00</text>
      </g>
      <text x="182" y="74" text-anchor="end" font-family={MONO} font-size="7" font-weight="700" fill={C.muted}>
        26 digits
      </text>
    </svg>
  );
}
