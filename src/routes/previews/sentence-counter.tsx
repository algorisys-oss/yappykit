import { C, MONO, VIEWBOX } from './kit';

/** Sentences as bars by length, the one that runs on marked. */
export function Preview() {
  const bars = [46, 118, 30, 62];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {bars.map((w, i) => (
        <g transform={`translate(16 ${18 + i * 18})`}>
          <text x="0" y="8" fill={C.muted} font-size="8" font-weight="700" font-family={MONO}>
            {i + 1}
          </text>
          <rect x="12" y="1" width={w} height="9" rx="4.5" fill={w > 100 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
        </g>
      ))}
      <path d="M108 14 V90" stroke={C.fg} stroke-width="1.5" stroke-dasharray="2 2" opacity="0.6" />
      <text x="184" y="60" fill={C.accent} font-size="24" font-weight="700" font-family={MONO} text-anchor="end">
        4
      </text>
    </svg>
  );
}
