import { C, MONO, VIEWBOX } from './kit';

/** A purchase order going out to a supplier, with its PO number and order total. */
export function Preview() {
  const rows = [46, 56, 40];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="6" width="104" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="33" y="21" font-size="8" font-weight="700" fill={C.fg}>
        PURCHASE ORDER
      </text>
      <text x="33" y="32" font-family={MONO} font-size="7" font-weight="700" fill={C.muted}>
        PO-001
      </text>
      <path d="M33 40 H118" stroke={C.fg} stroke-width="1" />
      {rows.map((w, i) => (
        <g>
          <path d={`M33 ${49 + i * 8} H${33 + w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
          <path d={`M104 ${49 + i * 8} H118`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
        </g>
      ))}
      <rect x="70" y="76" width="50" height="14" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="95" y="86" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        428.50
      </text>
      <path d="M134 52 H158" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M152 46 L159 52 L152 58" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="164" y="38" width="26" height="28" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M164 47 H190 M177 38 V47" stroke={C.border} stroke-width="2" />
    </svg>
  );
}
