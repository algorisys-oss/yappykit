import { C, MONO, VIEWBOX } from './kit';

/** A ranked word-frequency chart beside a pair of headline figures. */
export function Preview() {
  const bars = [70, 52, 40, 30, 22];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {bars.map((w, i) => (
        <g>
          <rect x="14" y={16 + i * 15} width="20" height="6" rx="3" fill={C.muted} opacity="0.45" />
          <rect x="40" y={15 + i * 15} width={w} height="8" rx="4" fill={i === 0 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
        </g>
      ))}
      <rect x="126" y="14" width="60" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="156" y="36" fill={C.accent} font-size="13" font-weight="700" font-family={MONO} text-anchor="middle">
        1,284
      </text>
      <rect x="126" y="56" width="60" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="156" y="78" fill={C.fg} font-size="13" font-weight="700" font-family={MONO} text-anchor="middle">
        LIX 38
      </text>
    </svg>
  );
}
