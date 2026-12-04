import { C, MONO, VIEWBOX } from './kit';

/** Keys in written order beside the same keys sorted A to Z. */
export function Preview() {
  const card = (x: number, keys: string[], accent: boolean) => (
    <g transform={`translate(${x} 12)`}>
      <rect x="0" y="0" width="76" height="80" rx="6" fill={C.paper} stroke={accent ? C.accent : C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700" fill={accent ? C.accent : C.muted}>
        {keys.map((k, i) => (
          <text x="10" y={20 + i * 16}>
            "{k}": …
          </text>
        ))}
      </g>
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {card(12, ['name', 'id', 'zip', 'city'], false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 52 h14" />
        <path d="M103 47 l5 5 l-5 5" />
      </g>
      {card(112, ['city', 'id', 'name', 'zip'], true)}
    </svg>
  );
}
