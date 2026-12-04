import { C, MONO, VIEWBOX } from './kit';

/** Many impressions, a few of them clicked: the share is the rate. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(12 24)">
        {Array.from({ length: 30 }, (_, i) => (
          <circle cx={(i % 6) * 13 + 5} cy={Math.floor(i / 6) * 12 + 5} r="4" fill={i === 8 || i === 21 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="0.8" />
        ))}
      </g>
      <path d="M96 52 h12 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="116" y="22" width="74" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="153" y="50" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>
        6.7%
      </text>
      <text x="153" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        CTR
      </text>
    </svg>
  );
}
