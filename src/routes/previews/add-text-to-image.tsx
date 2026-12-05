import { C, VIEWBOX } from './kit';

/** A photo with an outlined headline in a dashed, movable box. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="8" width="140" height="88" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <path d="M30 96 L74 52 L104 78 L124 62 L170 96 Z" fill={C.paper} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <rect x="56" y="18" width="88" height="24" fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="4 3" />
      <text x="100" y="36" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill={C.paper} stroke={C.fg} stroke-width="3" paint-order="stroke">
        SALE
      </text>
      <path d="M150 44 L150 54 M145 49 L155 49" stroke={C.muted} stroke-width="1.5" stroke-linecap="round" />
    </svg>
  );
}
