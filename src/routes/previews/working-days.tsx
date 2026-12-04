import { C, VIEWBOX } from './kit';

/** A month grid: weekdays counted, weekends and one holiday left out. */
export function Preview() {
  const cell = 18;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(37 10)">
        {Array.from({ length: 28 }, (_, i) => {
          const col = i % 7;
          const row = Math.floor(i / 7);
          const weekend = col >= 5;
          const holiday = i === 18;
          return (
            <rect
              x={col * cell}
              y={row * cell + 12}
              width={cell - 4}
              height={cell - 4}
              rx="3"
              fill={weekend || holiday ? C.paper : C.accentSoft}
              stroke={holiday ? C.accent : weekend ? C.border : C.accent}
              stroke-width={holiday ? 2 : 1}
              stroke-dasharray={holiday ? '2 2' : undefined}
            />
          );
        })}
        <path d="M0 4 H122" stroke={C.border} stroke-width="3" stroke-linecap="round" />
      </g>
    </svg>
  );
}
