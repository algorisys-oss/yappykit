import { C, VIEWBOX } from './kit';

/** A nested list of headings, each one a link down the page. */
export function Preview() {
  const rows = [
    { x: 0, w: 70, y: 0 },
    { x: 16, w: 52, y: 18 },
    { x: 16, w: 40, y: 36 },
    { x: 0, w: 62, y: 54 },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="10" width="140" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g transform="translate(46 24)">
        {rows.map((r, i) => (
          <>
            <text x={r.x} y={r.y + 8} fill={C.muted} font-size="10" font-weight="800">
              {r.x ? '–' : `${i === 0 ? 1 : 2}.`}
            </text>
            <rect x={r.x + 12} y={r.y} width={r.w} height="9" rx="2" fill={i === 1 ? C.accent : C.accentSoft} />
          </>
        ))}
      </g>
      <text x="152" y="34" fill={C.accent} font-size="12" font-weight="800" text-anchor="middle">#</text>
    </svg>
  );
}
