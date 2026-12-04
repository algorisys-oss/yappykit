import { C, MONO, VIEWBOX } from './kit';

/** Two calendar pages joined by a span, with the day count between them. */
export function Preview() {
  const page = (x: number, day: string, accent: boolean) => (
    <g transform={`translate(${x} 22)`}>
      <rect x="0" y="0" width="46" height="52" rx="5" fill={C.paper} stroke={accent ? C.accent : C.border} stroke-width="2" />
      <rect x="0" y="0" width="46" height="13" rx="5" fill={accent ? C.accent : C.accentSoft} />
      <text x="23" y="40" text-anchor="middle" font-family={MONO} font-size="18" font-weight="700" fill={C.fg}>
        {day}
      </text>
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {page(14, '1', false)}
      {page(140, '25', true)}
      <path d="M66 48 H134" stroke={C.accent} stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round" />
      <path d="M128 43 L134 48 L128 53" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="74" y="64" width="52" height="18" rx="9" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="100" y="77" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        358 d
      </text>
    </svg>
  );
}
