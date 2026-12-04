import { C, MONO, VIEWBOX } from './kit';

/** A thousand impressions, drawn as a grid of eyes on screens, and what they cost. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(10 22)">
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <g transform={`translate(${c * 22} ${r * 21})`}>
              <rect width="18" height="16" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
              <ellipse cx="9" cy="8" rx="5" ry="3" fill="none" stroke={C.accent} stroke-width="1.2" />
              <circle cx="9" cy="8" r="1.4" fill={C.accent} />
            </g>
          )),
        )}
      </g>
      <rect x="110" y="22" width="80" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="150" y="50" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>
        $5.00
      </text>
      <text x="150" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        PER 1,000
      </text>
    </svg>
  );
}
