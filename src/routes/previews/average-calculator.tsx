import { C, MONO, VIEWBOX } from './kit';

/** A row of bars levelled to their mean, and the three averages. */
export function Preview() {
  const bars = [24, 32, 28, 48, 28, 20, 36];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="96" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {bars.map((h, i) => (
        <rect x={19 + i * 12} y={84 - h} width="8" height={h} rx="1.5" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      ))}
      <path d="M15 53 h86" stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      <rect x="114" y="12" width="76" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="122" y="36" fill={C.muted}>mean</text>
        <text x="182" y="36" text-anchor="end" fill={C.accent}>7.71</text>
        <text x="122" y="58" fill={C.muted}>median</text>
        <text x="182" y="58" text-anchor="end" fill={C.fg}>7</text>
        <text x="122" y="80" fill={C.muted}>mode</text>
        <text x="182" y="80" text-anchor="end" fill={C.fg}>7</text>
      </g>
    </svg>
  );
}
