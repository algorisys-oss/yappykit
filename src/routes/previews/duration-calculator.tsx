import { C, MONO, VIEWBOX } from './kit';

/** Durations stacked like a sum, with the total under the rule. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="8" width="120" height="88" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[
        ['', '1h 30m', 26],
        ['+', '2:20:00', 42],
        ['-', '45m', 58],
      ].map(([sign, v, y]) => (
        <g>
          <text x="54" y={y} font-family={MONO} font-size="10" font-weight="700" fill={C.accent}>
            {sign}
          </text>
          <text x="146" y={y} text-anchor="end" font-family={MONO} font-size="10" fill={C.muted}>
            {v}
          </text>
        </g>
      ))}
      <path d="M52 66 H148" stroke={C.fg} stroke-width="1.5" />
      <text x="146" y="84" text-anchor="end" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        3:05:00
      </text>
    </svg>
  );
}
