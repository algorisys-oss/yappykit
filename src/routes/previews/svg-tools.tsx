import { C, MONO, VIEWBOX } from './kit';

/** An SVG drawn on a checkerboard, beside its source with line numbers. */
export function Preview() {
  const rows = [0, 1, 2, 3, 4];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="84" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => ((r + c) % 2 ? <rect x={12 + c * 20} y={14 + r * 19} width="20" height="19" fill={C.border} opacity="0.5" /> : null)),
      )}
      <circle cx="52" cy="52" r="24" fill={C.accentSoft} stroke={C.accent} stroke-width="3" />
      <path d="M40 60 L52 36 L64 60 Z" fill={C.accent} />
      <rect x="104" y="12" width="86" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((i) => (
        <>
          <text x="116" y={30 + i * 14} text-anchor="end" font-family={MONO} font-size="8" fill={C.muted}>
            {i + 1}
          </text>
          <rect x="122" y={24 + i * 14} width={[50, 60, 40, 56, 30][i]} height="6" rx="2" fill={i === 2 ? C.accent : C.border} />
        </>
      ))}
    </svg>
  );
}
