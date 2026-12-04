import { C, MONO, VIEWBOX } from './kit';

/** Blocks of text separated by blank lines, each numbered. */
export function Preview() {
  const blocks = [
    [70, 52],
    [74, 70, 66, 40],
    [58],
  ];
  let y = 14;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {blocks.map((b, i) => {
        const top = y;
        y += b.length * 9 + 10;
        return (
          <g>
            <circle cx="30" cy={top + 4} r="7" fill={i === 1 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
            <text x="30" y={top + 7} fill={i === 1 ? C.paper : C.accent} font-size="8" font-weight="700" font-family={MONO} text-anchor="middle">
              {i + 1}
            </text>
            {b.map((w, j) => (
              <rect x="46" y={top + j * 9} width={w * 1.7} height="5" rx="2.5" fill={C.muted} opacity="0.45" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
