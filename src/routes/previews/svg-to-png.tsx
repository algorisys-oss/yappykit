import { C, MONO, VIEWBOX } from './kit';

/** A vector shape turned into a grid of pixels at twice the size. */
export function Preview() {
  const px: [number, number][] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if ((c - 2.5) ** 2 + (r - 2.5) ** 2 <= 7.5) px.push([c, r]);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="22" width="56" height="56" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="40" cy="50" r="18" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="40" y="94" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        .svg
      </text>
      <path d="M78 50 L98 50 M92 44 L98 50 L92 56" stroke={C.muted} stroke-width="2" fill="none" />
      <rect x="108" y="10" width="80" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      {px.map(([c, r]) => (
        <rect x={114 + c * 11.3} y={16 + r * 11.3} width="10.3" height="10.3" fill={C.accent} />
      ))}
      <text x="148" y="100" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>
        .png 2×
      </text>
    </svg>
  );
}
