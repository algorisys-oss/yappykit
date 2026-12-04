import { C, MONO, VIEWBOX } from './kit';

const PIPS: Record<number, [number, number][]> = {
  3: [[-8, -8], [0, 0], [8, 8]],
  5: [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]],
  6: [[-8, -8], [8, -8], [-8, 0], [8, 0], [-8, 8], [8, 8]],
};

/** Three dice and their total. */
export function Preview() {
  const dice: [number, number][] = [[34, 6], [76, 3], [118, 5]];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {dice.map(([x, face]) => (
        <g>
          <rect x={x - 17} y="35" width="34" height="34" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
          {PIPS[face]!.map(([dx, dy]) => (
            <circle cx={x + dx} cy={52 + dy} r="2.8" fill={C.fg} />
          ))}
        </g>
      ))}
      <text x="150" y="58" font-family={MONO} font-size="14" font-weight="700" fill={C.muted}>
        =
      </text>
      <text x="176" y="60" text-anchor="middle" font-family={MONO} font-size="20" font-weight="700" fill={C.accent}>
        14
      </text>
    </svg>
  );
}
