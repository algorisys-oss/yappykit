import { C, VIEWBOX, MONO } from './kit';

/** A product barcode with long guard bars and its digits in two groups, the check digit highlighted. */
const LEFT = [1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 4];
const RIGHT = [2, 1, 1, 3, 1, 2, 3, 1, 1, 1, 2, 2];

function run(start: number, widths: number[]) {
  let x = start;
  const out: Array<{ x: number; w: number }> = [];
  widths.forEach((w, i) => {
    if (i % 2 === 0) out.push({ x, w: w * 2 });
    x += w * 2;
  });
  return out;
}

export function Preview() {
  const guard = (x: number) => [
    <rect x={x} y="16" width="2" height="66" fill={C.fg} />,
    <rect x={x + 4} y="16" width="2" height="66" fill={C.fg} />,
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="8" width="140" height="90" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      {guard(46)}
      {run(54, LEFT).map((b) => (
        <rect x={b.x} y="16" width={b.w} height="58" fill={C.fg} />
      ))}
      {guard(96)}
      {run(104, RIGHT).map((b) => (
        <rect x={b.x} y="16" width={b.w} height="58" fill={C.fg} />
      ))}
      {guard(148)}
      <text x="40" y="90" font-family={MONO} font-size="9" fill={C.fg}>
        4
      </text>
      <text x="56" y="90" font-family={MONO} font-size="9" fill={C.fg}>
        006381
      </text>
      <text x="106" y="90" font-family={MONO} font-size="9" fill={C.fg}>
        33393<tspan fill={C.accent}>1</tspan>
      </text>
    </svg>
  );
}
