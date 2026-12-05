import { C, VIEWBOX } from './kit';

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7];

/** A sheet of small pictures in a grid, each with a name line under it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="36" y="6" width="128" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      {CELLS.map((i) => {
        const x = 44 + (i % 4) * 29;
        const y = 14 + Math.floor(i / 4) * 42;
        return (
          <g>
            <rect x={x} y={y} width="24" height="24" rx="2" fill={i % 3 === 0 ? C.accentSoft : C.paper} stroke={i === 5 ? C.accent : C.muted} stroke-width="1.5" />
            <path d={`M${x + 4} ${y + 19} L${x + 10} ${y + 11} L${x + 15} ${y + 16} L${x + 20} ${y + 19} Z`} fill={i === 5 ? C.accent : C.border} />
            <path d={`M${x + 3} ${y + 31} H${x + 21}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          </g>
        );
      })}
    </svg>
  );
}
