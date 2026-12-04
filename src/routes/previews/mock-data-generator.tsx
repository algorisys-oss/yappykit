import { C, MONO, VIEWBOX } from './kit';

/** Fake rows, offered as JSON, CSV or SQL. */
export function Preview() {
  const rows = [
    ['1', 'Priya', 'Pune'],
    ['2', 'Emil', 'Oslo'],
    ['3', 'Yara', 'Lima'],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="126" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M10 30 h126" stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="18" y="24" fill={C.muted}>id</text>
        <text x="40" y="24" fill={C.muted}>name</text>
        <text x="90" y="24" fill={C.muted}>city</text>
        {rows.map((r, i) => (
          <g>
            <text x="18" y={46 + i * 18} fill={C.accent}>{r[0]}</text>
            <text x="40" y={46 + i * 18} fill={C.fg}>{r[1]}</text>
            <text x="90" y={46 + i * 18} fill={C.fg}>{r[2]}</text>
          </g>
        ))}
      </g>
      <g font-family={MONO} font-size="8" font-weight="700" text-anchor="middle">
        <rect x="146" y="10" width="44" height="24" rx="5" fill={C.accent} />
        <text x="168" y="25" fill={C.paper}>JSON</text>
        <rect x="146" y="40" width="44" height="24" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="168" y="55" fill={C.fg}>CSV</text>
        <rect x="146" y="70" width="44" height="24" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="168" y="85" fill={C.fg}>SQL</text>
      </g>
    </svg>
  );
}
