import { C, MONO, VIEWBOX } from './kit';

/** A shop bill: item rows with quantities and prices, a tax line and the total. */
export function Preview() {
  const rows = [
    [40, '1', '2,400'],
    [34, '1', '1,100'],
    [28, '1', '250'],
  ] as const;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="6" width="120" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="50" y="21" font-size="10" font-weight="700" fill={C.fg}>
        BILL
      </text>
      <path d="M118 15 H150" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M50 28 H150" stroke={C.fg} stroke-width="1" />
      {rows.map(([w, q, p], i) => (
        <g>
          <path d={`M50 ${38 + i * 10} H${50 + w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <text x="106" y={41 + i * 10} text-anchor="end" font-family={MONO} font-size="7" fill={C.muted}>
            {q}
          </text>
          <text x="150" y={41 + i * 10} text-anchor="end" font-family={MONO} font-size="7" fill={C.fg}>
            {p}
          </text>
        </g>
      ))}
      <path d="M96 70 H150" stroke={C.border} stroke-width="1" />
      <text x="96" y="79" font-family={MONO} font-size="7" fill={C.muted}>
        GST 18%
      </text>
      <text x="150" y="79" text-anchor="end" font-family={MONO} font-size="7" fill={C.fg}>
        675
      </text>
      <text x="150" y="92" text-anchor="end" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>
        4,425.00
      </text>
    </svg>
  );
}
