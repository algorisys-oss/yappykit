import { C, MONO, VIEWBOX } from './kit';

/** An expense report: dated lines, each tagged with its category, adding up to the amount to pay back. */
export function Preview() {
  const rows = [
    { day: '03', tag: 26, w: 30, amt: '86.40' },
    { day: '04', tag: 20, w: 24, amt: '42.15' },
    { day: '07', tag: 30, w: 18, amt: '27.00' },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="6" width="160" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="29" y="21" font-size="8" font-weight="700" fill={C.fg}>
        EXPENSE REPORT
      </text>
      <path d="M29 28 H171" stroke={C.fg} stroke-width="1" />
      {rows.map((r, i) => {
        const y = 40 + i * 12;
        return (
          <g>
            <text x="29" y={y} font-family={MONO} font-size="7" fill={C.muted}>
              {r.day}
            </text>
            <rect x="42" y={y - 6} width={r.tag} height="8" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
            <path d={`M${48 + r.tag} ${y - 2} H${48 + r.tag + r.w}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" />
            <text x="171" y={y} text-anchor="end" font-family={MONO} font-size="7" fill={C.fg}>
              {r.amt}
            </text>
          </g>
        );
      })}
      <path d="M112 78 H171" stroke={C.fg} stroke-width="1" />
      <text x="171" y="90" text-anchor="end" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        155.55
      </text>
    </svg>
  );
}
