import { C, VIEWBOX, MONO } from './kit';

/** Bar widths from a real Code 128 start pattern and a few symbols, with the text below. */
const WIDTHS = [2, 1, 1, 2, 1, 4, 1, 3, 1, 1, 2, 2, 3, 1, 1, 2, 2, 1, 1, 1, 3, 2, 1, 3, 2, 1, 1, 2, 2, 3, 3, 1, 1, 1, 2];

export function Preview() {
  let x = 30;
  const bars: Array<{ x: number; w: number }> = [];
  WIDTHS.forEach((w, i) => {
    if (i % 2 === 0) bars.push({ x, w: w * 2.6 });
    x += w * 2.6;
  });
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="12" width="168" height="80" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      {bars.map((b) => (
        <rect x={b.x} y="20" width={b.w} height="52" fill={C.fg} />
      ))}
      <text x="100" y="86" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>
        SKU-10042
      </text>
    </svg>
  );
}
