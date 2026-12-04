import { C, MONO, VIEWBOX } from './kit';

/** The four adult BMI bands on one scale, with a marker in the healthy band. */
export function Preview() {
  // Widths follow the bands from 15 to 35: under 18.5, 18.5 to 25, 25 to 30, 30 and up.
  const bands = [
    { x: 10, w: 31, fill: C.paper },
    { x: 41, w: 59, fill: C.accentSoft },
    { x: 100, w: 45, fill: C.paper },
    { x: 145, w: 45, fill: C.paper },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {bands.map((b) => (
        <rect x={b.x} y="50" width={b.w} height="18" fill={b.fill} stroke={C.border} stroke-width="1.5" />
      ))}
      <path d="M76 44 V74" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <circle cx="76" cy="40" r="4" fill={C.accent} />
      <text x="76" y="30" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        22.9
      </text>
      <text x="41" y="84" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>18.5</text>
      <text x="100" y="84" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>25</text>
      <text x="145" y="84" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>30</text>
    </svg>
  );
}
