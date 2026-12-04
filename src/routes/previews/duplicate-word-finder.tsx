import { C, MONO, VIEWBOX } from './kit';

/** A sentence with "the the" marked, above a short ranking of the words used most. */
export function Preview() {
  const bars = [
    ['data', 52],
    ['report', 36],
    ['team', 24],
  ] as const;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="12" y="10" width="176" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="22" y="29" fill={C.fg}>
          saw
        </text>
        <rect x="46" y="17" width="48" height="16" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
        <text x="51" y="29" fill={C.accent}>
          the the
        </text>
        <text x="100" y="29" fill={C.fg}>
          report
        </text>
      </g>
      {bars.map(([w, len], i) => (
        <g transform={`translate(12 ${54 + i * 15})`}>
          <text x="0" y="8" fill={C.muted} font-size="8.5" font-weight="700" font-family={MONO}>
            {w}
          </text>
          <rect x="44" y="1" width={len * 2.4} height="8" rx="4" fill={i === 0 ? C.accent : C.accentSoft} />
        </g>
      ))}
    </svg>
  );
}
