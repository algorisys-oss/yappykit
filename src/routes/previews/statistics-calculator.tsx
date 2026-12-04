import { C, MONO, VIEWBOX } from './kit';

/** A row of bars with the mean line through them, and the figures it gives. */
export function Preview() {
  const bars = [30, 44, 52, 36, 58, 40];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="92" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {bars.map((h, i) => (
        <rect x={20 + i * 13} y={84 - h} width="9" height={h} rx="1.5" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      ))}
      <path d="M16 41 h80" stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      <rect x="110" y="12" width="80" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="118" y="32" fill={C.muted}>mean</text>
        <text x="182" y="32" text-anchor="end" fill={C.fg}>81.3</text>
        <text x="118" y="50" fill={C.muted}>median</text>
        <text x="182" y="50" text-anchor="end" fill={C.fg}>85</text>
        <text x="118" y="68" fill={C.muted}>mode</text>
        <text x="182" y="68" text-anchor="end" fill={C.fg}>85</text>
        <text x="118" y="86" fill={C.muted}>sd</text>
        <text x="182" y="86" text-anchor="end" fill={C.accent}>9.32</text>
      </g>
    </svg>
  );
}
