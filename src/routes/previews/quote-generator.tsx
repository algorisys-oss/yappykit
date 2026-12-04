import { C, MONO, VIEWBOX } from './kit';

/** A quote page with its quoted total, and a calendar tag for how long the price holds. */
export function Preview() {
  const rows = [50, 58, 44];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="6" width="104" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="40" y="22" font-size="10" font-weight="700" fill={C.fg}>
        QUOTE
      </text>
      <path d="M40 32 H72 M40 37 H64" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M40 46 H124" stroke={C.fg} stroke-width="1" />
      {rows.map((w, i) => (
        <g>
          <path d={`M40 ${55 + i * 8} H${40 + w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <path d={`M110 ${55 + i * 8} H124`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
        </g>
      ))}
      <rect x="78" y="78" width="48" height="14" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="102" y="88" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        891.00
      </text>
      <g transform="translate(144 30)">
        <rect x="0" y="0" width="40" height="40" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <path d="M0 11 H40" stroke={C.accent} stroke-width="2" />
        <path d="M10 -4 V5 M30 -4 V5" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
        <text x="20" y="31" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
          30
        </text>
      </g>
    </svg>
  );
}
