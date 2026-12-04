import { C, MONO, VIEWBOX } from './kit';

/** A random PIN drawn digit by digit. */
export function Preview() {
  const digits = ['5', '8', '3', '0', '2', '7'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {digits.map((d, i) => (
        <g>
          <rect x={13 + i * 30} y="26" width="24" height="34" rx="5" fill={C.paper} stroke={i < 4 ? C.accent : C.border} stroke-width="2" />
          <text x={25 + i * 30} y="49" text-anchor="middle" font-family={MONO} font-size="15" font-weight="700" fill={C.fg}>
            {d}
          </text>
        </g>
      ))}
      <g fill={C.muted}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle cx={25 + i * 30} cy="76" r="3" />
        ))}
      </g>
    </svg>
  );
}
