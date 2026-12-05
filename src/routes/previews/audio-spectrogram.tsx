import { C, VIEWBOX } from './kit';

/** Bands of brightness rising over time: a tone, its harmonic, and a sweep. */
export function Preview() {
  const cells = [];
  for (let x = 0; x < 30; x++)
    for (let y = 0; y < 14; y++) {
      const sweep = Math.abs(y - (13 - x * 0.4)) < 0.8;
      const tone = y === 10 || (y === 5 && x % 6 < 4);
      const o = sweep ? 0.95 : tone ? 0.7 : 0.08 + ((x * 7 + y * 3) % 5) * 0.03;
      cells.push(<rect x={10 + x * 6} y={8 + y * 6} width="6" height="6" fill={C.accent} opacity={o} />);
    }
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="8" width="180" height="84" fill={C.paper} stroke={C.border} />
      {cells}
    </svg>
  );
}
