import { C, VIEWBOX } from './kit';

/** A letter with a hard, stepped shadow behind it. */
export function Preview() {
  const glyph = (dx: number, fill: string, opacity = 1) => (
    <text x={100 + dx} y={74 + dx} text-anchor="middle" font-family="system-ui, sans-serif" font-size="64" font-weight="900" fill={fill} opacity={opacity}>
      Aa
    </text>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {glyph(6, C.muted, 0.35)}
      {glyph(4, C.muted, 0.5)}
      {glyph(2, C.accentSoft)}
      {glyph(0, C.accent)}
    </svg>
  );
}
