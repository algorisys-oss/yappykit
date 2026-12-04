import { C, MONO, VIEWBOX } from './kit';

/** One pay figure read across hour, week, month and year. */
export function Preview() {
  const rows = [
    ['HOUR', '25'],
    ['WEEK', '1,000'],
    ['MONTH', '4,333'],
    ['YEAR', '52,000'],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="10" width="140" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map(([label, value], i) => (
        <g>
          {i > 0 && <path d={`M38 ${12 + i * 20} H162`} stroke={C.border} stroke-width="1" />}
          <text x="42" y={26 + i * 20} fill={C.muted} font-size="7" font-weight="700">
            {label}
          </text>
          <text x="158" y={26 + i * 20} fill={i === 3 ? C.accent : C.fg} font-size="10" font-weight="700" font-family={MONO} text-anchor="end">
            {value}
          </text>
        </g>
      ))}
    </svg>
  );
}
