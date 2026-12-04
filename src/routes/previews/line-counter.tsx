import { C, MONO, VIEWBOX } from './kit';

/** Numbered lines, one blank and one running past a column guide. */
export function Preview() {
  const lines = [60, 82, 0, 70, 128, 44];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="10" width="26" height="84" rx="4" fill={C.accentSoft} />
      {lines.map((w, i) => (
        <g>
          <text x="34" y={23 + i * 13} fill={C.accent} font-size="8" font-weight="700" font-family={MONO} text-anchor="end">
            {i + 1}
          </text>
          {w > 0 && <rect x="48" y={17 + i * 13} width={w} height="6" rx="3" fill={w > 110 ? C.accent : C.muted} opacity={w > 110 ? 1 : 0.45} />}
        </g>
      ))}
      <path d="M158 10 V94" stroke={C.fg} stroke-width="1.5" stroke-dasharray="2 2" opacity="0.6" />
    </svg>
  );
}
