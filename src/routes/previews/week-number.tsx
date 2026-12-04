import { C, MONO, VIEWBOX } from './kit';

/** A row of seven days, Monday to Sunday, under its ISO week number. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="62" y="12" width="76" height="24" rx="12" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="100" y="29" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>
        W49
      </text>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
        <g transform={`translate(${17 + i * 24} 50)`}>
          <rect x="0" y="0" width="20" height="34" rx="4" fill={i === 4 ? C.accent : C.paper} stroke={i === 4 ? C.accent : C.border} stroke-width="1.5" />
          <text x="10" y="22" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={i === 4 ? C.paper : C.muted}>
            {d}
          </text>
        </g>
      ))}
    </svg>
  );
}
