import { C, MONO, VIEWBOX } from './kit';

/** A parcel with its packing slip: items ticked off with quantities, and no prices. */
export function Preview() {
  const rows = [
    { w: 40, n: '3' },
    { w: 30, n: '2' },
    { w: 46, n: '1' },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="40" width="70" height="56" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M22 54 H92 M57 40 V54" stroke={C.border} stroke-width="2" />
      <rect x="82" y="8" width="96" height="88" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="91" y="23" font-size="8" font-weight="700" fill={C.fg}>
        PACKING SLIP
      </text>
      <path d="M91 31 H136" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M91 40 H169" stroke={C.fg} stroke-width="1" />
      {rows.map((r, i) => (
        <g>
          <path
            d={`M92 ${50 + i * 13} L95 ${53 + i * 13} L100 ${47 + i * 13}`}
            fill="none"
            stroke={C.accent}
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d={`M106 ${50 + i * 13} H${106 + r.w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <text x="169" y={53 + i * 13} text-anchor="end" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
            {r.n}
          </text>
        </g>
      ))}
    </svg>
  );
}
