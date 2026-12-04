import { C, MONO, VIEWBOX } from './kit';

/** Three values on bars as wide as their weights, balancing at the weighted mean. */
export function Preview() {
  const parts = [
    { w: 20, v: '90' },
    { w: 30, v: '75' },
    { w: 50, v: '82' },
  ];
  let x = 14;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="120" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {parts.map((p, i) => {
        const width = p.w * 1.12;
        const at = x;
        x += width;
        return (
          <g>
            <rect x={at} y="40" width={width - 2} height="22" rx="2" fill={i === 2 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1.5" />
            <text x={at + (width - 2) / 2} y="34" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
              {p.v}
            </text>
            <text x={at + (width - 2) / 2} y="76" text-anchor="middle" font-family={MONO} font-size="7" font-weight="700" fill={C.muted}>
              {p.w}%
            </text>
          </g>
        );
      })}
      <rect x="138" y="30" width="52" height="44" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="164" y="57" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.accent}>
        81.5
      </text>
    </svg>
  );
}
