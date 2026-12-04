import { C, VIEWBOX } from './kit';

/** Three tiles side by side: stripes, dots and checks. */
export function Preview() {
  const dots = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) dots.push(<circle cx={82 + x * 12} cy={28 + y * 14} r="3" fill={C.accent} />);
  const checks = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2 === 0) checks.push(<rect x={140 + x * 12} y={22 + y * 14} width="12" height="14" fill={C.fg} />);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <clipPath id="css-pattern-preview-a">
          <rect x="14" y="22" width="48" height="56" rx="4" />
        </clipPath>
      </defs>
      <rect x="14" y="22" width="48" height="56" rx="4" fill={C.paper} stroke={C.border} />
      <g clip-path="url(#css-pattern-preview-a)">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path d={`M${i * 14 - 40} 80 l60 -60`} stroke={C.accentSoft} stroke-width="5" />
        ))}
      </g>
      <rect x="76" y="22" width="48" height="56" rx="4" fill={C.paper} stroke={C.border} />
      {dots}
      <rect x="140" y="22" width="48" height="56" fill={C.paper} />
      {checks}
      <rect x="140" y="22" width="48" height="56" rx="4" fill="none" stroke={C.border} />
    </svg>
  );
}
