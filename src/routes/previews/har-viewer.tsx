import { C, VIEWBOX, MONO } from './kit';

/** A network table: status codes beside a waterfall, one failed row in red. */
const ROWS = [
  { code: '200', x: 0, w: 30, bad: false },
  { code: '200', x: 18, w: 22, bad: false },
  { code: '304', x: 26, w: 12, bad: false },
  { code: '500', x: 34, w: 40, bad: true },
  { code: '200', x: 50, w: 28, bad: false },
];

export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="10" width="168" height="84" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="26" y="25" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        .HAR
      </text>
      {ROWS.map((r, i) => (
        <g transform={`translate(0 ${34 + i * 12})`}>
          <text x="26" y="6" font-family={MONO} font-size="7" font-weight="700" fill={r.bad ? 'var(--zen-color-error)' : C.muted}>
            {r.code}
          </text>
          <rect x="48" y="1" width="44" height="5" rx="2" fill={C.border} />
          <rect x={100 + r.x} y="1" width={r.w} height="5" rx="2" fill={r.bad ? 'var(--zen-color-error)' : C.accent} />
        </g>
      ))}
    </svg>
  );
}
