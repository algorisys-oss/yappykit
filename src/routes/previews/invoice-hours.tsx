import { C, MONO, VIEWBOX } from './kit';

/** Hours from a timesheet becoming invoice lines: hours times the rate, then the amount due. */
export function Preview() {
  const rows = [
    { h: '2.5', amt: '200.00' },
    { h: '0.75', amt: '60.00' },
    { h: '4', amt: '320.00' },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="40" cy="52" r="22" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M40 38 V52 L50 58" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M68 52 H82" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M77 47 L83 52 L77 57" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="90" y="6" width="92" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="98" y="21" font-size="8" font-weight="700" fill={C.fg}>
        INVOICE
      </text>
      <path d="M98 28 H174" stroke={C.fg} stroke-width="1" />
      {rows.map((r, i) => (
        <g>
          <text x="98" y={41 + i * 11} font-family={MONO} font-size="7" fill={C.muted}>
            {r.h} h
          </text>
          <text x="174" y={41 + i * 11} text-anchor="end" font-family={MONO} font-size="7" fill={C.fg}>
            {r.amt}
          </text>
        </g>
      ))}
      <rect x="124" y="76" width="52" height="14" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="150" y="86" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        580.00
      </text>
    </svg>
  );
}
