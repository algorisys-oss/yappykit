import { C, MONO, VIEWBOX } from './kit';

/** Three columns of a table, each with its type and how full it is. */
export function Preview() {
  const cols = [
    { x: 10, name: 'Qty', type: '123', fill: 0.9 },
    { x: 74, name: 'Region', type: 'Abc', fill: 0.7 },
    { x: 138, name: 'Date', type: 'date', fill: 1 },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {cols.map((c) => (
        <g>
          <rect x={c.x} y="10" width="52" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
          <text x={c.x + 8} y="28" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
            {c.name}
          </text>
          <rect x={c.x + 8} y="36" width="36" height="14" rx="4" fill={C.accentSoft} />
          <text x={c.x + 26} y="46" font-family={MONO} font-size="8" font-weight="700" text-anchor="middle" fill={C.accent}>
            {c.type}
          </text>
          <rect x={c.x + 8} y="62" width="36" height="5" rx="2.5" fill={C.border} />
          <rect x={c.x + 8} y="62" width={36 * c.fill} height="5" rx="2.5" fill={C.accent} />
          <rect x={c.x + 8} y="76" width="24" height="4" rx="2" fill={C.muted} opacity="0.5" />
        </g>
      ))}
    </svg>
  );
}
