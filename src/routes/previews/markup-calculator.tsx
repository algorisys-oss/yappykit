import { C, MONO, VIEWBOX } from './kit';

/** A cost bar, then the markup stacked on top of it to make the price. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M24 88 H176" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="44" y="48" width="36" height="40" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="120" y="48" width="36" height="40" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="120" y="28" width="36" height="20" rx="3" fill={C.accent} />
      <path d="M88 68 H110 M104 62 L110 68 L104 74" stroke={C.muted} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <text x="138" y="20" fill={C.accent} font-size="11" font-weight="700" font-family={MONO} text-anchor="middle">
        +50%
      </text>
    </svg>
  );
}
