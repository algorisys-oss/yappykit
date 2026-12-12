import { C, VIEWBOX } from './kit';

/** Columns of colour that melt downwards into streaks, the pixel-sort look. */
export function Preview() {
  const lengths = [30, 52, 18, 64, 40, 70, 26, 58, 44, 36, 62, 22];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="pixel-sorting-preview-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={C.accentSoft} />
          <stop offset="1" stop-color={C.accent} />
        </linearGradient>
      </defs>
      <rect x="40" y="14" width="120" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {lengths.map((l, i) => (
        <rect x={44 + i * 9.6} y="18" width="9.6" height={l} fill="url(#pixel-sorting-preview-g)" />
      ))}
      <rect x="40" y="14" width="120" height="76" rx="5" fill="none" stroke={C.border} stroke-width="2" />
    </svg>
  );
}
