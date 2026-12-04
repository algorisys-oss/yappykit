import { C, MONO, VIEWBOX } from './kit';

/** Four boxes of days, hours, minutes and seconds left. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {['27', '12', '04', '09'].map((v, i) => (
        <g transform={`translate(${14 + i * 44} 26)`}>
          <rect x="0" y="0" width="38" height="44" rx="5" fill={i === 0 ? C.accentSoft : C.paper} stroke={i === 0 ? C.accent : C.border} stroke-width="2" />
          <text x="19" y="29" text-anchor="middle" font-family={MONO} font-size="17" font-weight="700" fill={C.fg}>
            {v}
          </text>
          <path d="M10 52 H28" stroke={C.border} stroke-width="3" stroke-linecap="round" />
        </g>
      ))}
    </svg>
  );
}
