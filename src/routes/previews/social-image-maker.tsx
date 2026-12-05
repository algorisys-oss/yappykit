import { C, VIEWBOX } from './kit';

/** One headline in three platform shapes: wide, square and tall. */
export function Preview() {
  const frame = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x={x + w * 0.15} y={y + h / 2 - 4} width={w * 0.6} height="5" rx="2.5" fill={C.accent} />
      <rect x={x + w * 0.15} y={y + h / 2 + 4} width={w * 0.4} height="3" rx="1.5" fill={C.muted} />
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {frame(10, 26, 92, 48)}
      {frame(112, 30, 44, 44)}
      {frame(166, 14, 26, 46)}
    </svg>
  );
}
