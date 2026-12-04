import { C, VIEWBOX } from './kit';

/** Lines of text where the same phrase turns up three times, each marked, with its count. */
export function Preview() {
  const rows = [
    { before: 10, at: 44 },
    { before: 64, at: 0 },
    { before: 28, at: 44 },
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="12" width="140" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((r, i) => {
        const y = 28 + i * 22;
        return (
          <g>
            <rect x="22" y={y} width={r.before} height="7" rx="3.5" fill={C.border} />
            <rect x={26 + r.before} y={y - 2} width="50" height="11" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
            <rect x={80 + r.before} y={y} width={Math.max(0, 54 - r.before)} height="7" rx="3.5" fill={C.border} />
          </g>
        );
      })}
      <circle cx="174" cy="52" r="15" fill={C.accent} />
      <text x="174" y="57" fill={C.paper} font-size="13" font-weight="700" text-anchor="middle">
        ×3
      </text>
    </svg>
  );
}
