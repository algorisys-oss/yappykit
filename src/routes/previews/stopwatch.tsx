import { C, MONO, VIEWBOX } from './kit';

/** A stopwatch running, with its lap list beside it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(52 58)">
        <rect x="-6" y="-48" width="12" height="8" rx="2" fill={C.accent} />
        <circle r="36" fill={C.paper} stroke={C.border} stroke-width="2" />
        <path d="M0 0 L18 -24" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
        <circle r="3" fill={C.fg} />
        {[0, 90, 180, 270].map((a) => (
          <path d="M0 -30 V-25" stroke={C.muted} stroke-width="2" transform={`rotate(${a})`} />
        ))}
      </g>
      {['1:38.42', '1:41.07', '1:36.15'].map((t, i) => (
        <g transform={`translate(104 ${24 + i * 22})`}>
          <rect x="0" y="0" width="84" height="17" rx="4" fill={i === 2 ? C.accentSoft : C.paper} stroke={i === 2 ? C.accent : C.border} stroke-width="1.5" />
          <text x="76" y="12" text-anchor="end" font-family={MONO} font-size="9.5" font-weight="700" fill={i === 2 ? C.fg : C.muted}>
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}
