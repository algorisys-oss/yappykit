import { C, VIEWBOX, MONO } from './kit';

/** A stack of pages, the front one carrying a padded Bates number in its corner. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="72" y="8" width="64" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <rect x="66" y="12" width="64" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <g transform="translate(60 16)">
        <rect width="64" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        {[12, 20, 28, 36, 44].map((y) => (
          <path d={`M8 ${y} H${y === 44 ? 34 : 56}`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.5" />
        ))}
        <rect x="18" y="62" width="42" height="12" rx="2" fill={C.accentSoft} />
        <text x="57" y="71" fill={C.accent} font-size="7" font-weight="700" font-family={MONO} text-anchor="end">
          ABC000001
        </text>
      </g>
    </svg>
  );
}
