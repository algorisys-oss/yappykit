import { C, MONO, VIEWBOX } from './kit';

/** Three lanes of noise, rougher to smoother: white, pink, brown. */
export function Preview() {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const lane = (y: number, smooth: number) => {
    let v = 0;
    return Array.from({ length: 90 }, (_, i) => {
      v = v * smooth + rand() * (1 - smooth);
      return `${i ? 'L' : 'M'}${40 + i * 1.65} ${y + v * (smooth ? 30 : 9)}`;
    }).join(' ');
  };
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {(['White', 'Pink', 'Brown'] as const).map((name, i) => (
        <g>
          <text x="8" y={24 + i * 30} font-family={MONO} font-size="9" fill={C.muted}>
            {name}
          </text>
          <path d={lane(21 + i * 30, [0, 0.6, 0.9][i]!)} fill="none" stroke={C.accent} stroke-width="1.3" />
        </g>
      ))}
    </svg>
  );
}
