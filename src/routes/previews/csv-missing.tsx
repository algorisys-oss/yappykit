import { C, VIEWBOX } from './kit';

/** A grid of cells with the blank ones picked out. */
export function Preview() {
  const blank = new Set(['1-2', '3-0', '2-3', '0-4']);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          const empty = blank.has(`${r}-${c}`);
          return (
            <rect
              x={26 + c * 30}
              y={12 + r * 21}
              width="26"
              height="17"
              rx="3"
              fill={empty ? C.paper : C.accentSoft}
              stroke={empty ? C.accent : C.border}
              stroke-width={empty ? 2 : 1.5}
              stroke-dasharray={empty ? '3 2' : undefined}
            />
          );
        }),
      )}
    </svg>
  );
}
