import { C, MONO, VIEWBOX } from './kit';

/** An invoice page: heading, two address blocks, item rows and the amount due. */
export function Preview() {
  const rows = [52, 60, 54];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="44" y="6" width="112" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="54" y="22" font-size="10" font-weight="700" fill={C.fg}>
        INVOICE
      </text>
      <path d="M118 15 H146 M126 21 H146" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M54 32 H84 M54 37 H78 M106 32 H136 M106 37 H130" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M54 46 H146" stroke={C.fg} stroke-width="1" />
      {rows.map((w, i) => (
        <g>
          <path d={`M54 ${55 + i * 8} H${54 + w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <path d={`M132 ${55 + i * 8} H146`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
        </g>
      ))}
      <rect x="100" y="78" width="48" height="14" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="124" y="88" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        432.00
      </text>
    </svg>
  );
}
