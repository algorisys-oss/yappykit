import { C, VIEWBOX } from './kit';

/** A gradient square cut to a hexagon, with corner handles. */
export function Preview() {
  const pts: [number, number][] = [[80, 14], [120, 14], [140, 52], [120, 90], [80, 90], [60, 52]];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="60" y="14" width="80" height="76" fill="none" stroke={C.border} stroke-dasharray="3 3" />
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={C.accent} />
      {pts.map(([x, y]) => (
        <circle cx={x} cy={y} r="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      ))}
    </svg>
  );
}
