import { C, MONO, VIEWBOX } from './kit';

/** A receipt slip with a torn edge, the total paid and a PAID stamp. */
export function Preview() {
  // The torn bottom edge: a zigzag across the slip.
  const teeth = Array.from({ length: 8 }, (_, i) => `L${66 + i * 8 + 4} 98 L${66 + (i + 1) * 8} 92`).join(' ');
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d={`M66 92 ${teeth} V6 H66 Z`} fill={C.paper} stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <text x="98" y="20" text-anchor="middle" font-size="9" font-weight="700" fill={C.fg}>
        RECEIPT
      </text>
      <path d="M74 30 H106 M74 38 H98 M74 46 H110" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M74 56 H122" stroke={C.fg} stroke-width="1" stroke-dasharray="2 2" />
      <text x="122" y="70" text-anchor="end" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        75.00
      </text>
      <g transform="rotate(-14 150 50)">
        <rect x="128" y="38" width="46" height="22" rx="4" fill="none" stroke={C.accent} stroke-width="2.5" />
        <text x="151" y="54" text-anchor="middle" font-size="11" font-weight="700" fill={C.accent}>
          PAID
        </text>
      </g>
    </svg>
  );
}
