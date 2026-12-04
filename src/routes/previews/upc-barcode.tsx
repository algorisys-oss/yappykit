import { C, VIEWBOX, MONO } from './kit';

/** A UPC-A barcode: the first and last digits outside the bars, the check digit highlighted. */
const LEFT = [3, 2, 1, 1, 2, 2, 1, 1, 1, 4, 1, 1];
const RIGHT = [1, 1, 3, 2, 2, 1, 1, 2, 1, 3, 2, 1];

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
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="26" y="8" width="148" height="90" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="46" y="16" width="2" height="66" fill={C.fg} />
      <rect x="50" y="16" width="6" height="66" fill={C.fg} />
      {run(60, LEFT).map((b) => (
        <rect x={b.x} y="16" width={b.w} height="58" fill={C.fg} />
      ))}
      <rect x="98" y="16" width="2" height="66" fill={C.fg} />
      <rect x="102" y="16" width="2" height="66" fill={C.fg} />
      {run(108, RIGHT).map((b) => (
        <rect x={b.x} y="16" width={b.w} height="58" fill={C.fg} />
      ))}
      <rect x="146" y="16" width="4" height="66" fill={C.fg} />
      <rect x="152" y="16" width="2" height="66" fill={C.fg} />
      <text x="36" y="82" font-family={MONO} font-size="8" fill={C.fg}>
        0
      </text>
      <text x="62" y="90" font-family={MONO} font-size="9" fill={C.fg}>
        36000
      </text>
      <text x="110" y="90" font-family={MONO} font-size="9" fill={C.fg}>
        29145
      </text>
      <text x="158" y="82" font-family={MONO} font-size="8" fill={C.accent}>
        2
      </text>
    </svg>
  );
}
