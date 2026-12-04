import { C, MONO, VIEWBOX } from './kit';

/** One bill fanning out into three shares that add back up to it. */
export function Preview() {
  const shares = ['33.34', '33.33', '33.33'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="70" y="8" width="60" height="24" rx="5" fill={C.accent} />
      <text x="100" y="24" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.paper}>
        100.00
      </text>
      {shares.map((s, i) => (
        <g>
          <path d={`M100 32 L${38 + i * 62} 62`} stroke={C.border} stroke-width="1.5" />
          <circle cx={38 + i * 62} cy="62" r="5" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
          <rect x={14 + i * 62} y="72" width="48" height="20" rx="4" fill={C.paper} stroke={i === 0 ? C.accent : C.border} stroke-width="1.5" />
          <text x={38 + i * 62} y="86" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
            {s}
          </text>
        </g>
      ))}
    </svg>
  );
}
