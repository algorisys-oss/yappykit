import { C, MONO, VIEWBOX } from './kit';

/** A proforma page, drawn dashed because it comes before the sale, with its total. */
export function Preview() {
  const rows = [56, 48, 60];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="44" y="6" width="112" height="92" rx="4" fill={C.paper} stroke={C.accent} stroke-width="2" stroke-dasharray="6 4" />
      <text x="54" y="22" font-size="10" font-weight="700" fill={C.fg}>
        PROFORMA
      </text>
      <path d="M54 29 H112" stroke={C.accent} stroke-width="2" stroke-linecap="round" opacity="0.6" />
      <path d="M54 37 H84 M106 37 H136" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M54 46 H146" stroke={C.fg} stroke-width="1" />
      {rows.map((w, i) => (
        <g>
          <path d={`M54 ${55 + i * 8} H${54 + w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <path d={`M132 ${55 + i * 8} H146`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
        </g>
      ))}
      <rect x="100" y="78" width="48" height="14" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="124" y="88" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        810.00
      </text>
    </svg>
  );
}
