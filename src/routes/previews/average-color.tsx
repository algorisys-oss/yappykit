import { C, VIEWBOX } from './kit';

/** Stripes of an image's colours flowing into the one swatch they average to. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="16" width="20" height="72" fill={C.accent} />
      <rect x="40" y="16" width="20" height="72" fill={C.accentSoft} />
      <rect x="60" y="16" width="20" height="72" fill={C.muted} />
      <rect x="20" y="16" width="60" height="72" rx="4" fill="none" stroke={C.border} stroke-width="2" />
      <path d="M90 52 H108 M102 46 L108 52 L102 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="118" y="22" width="60" height="60" rx="8" fill={`color-mix(in oklab, ${C.accent}, ${C.muted})`} stroke={C.border} stroke-width="2" />
    </svg>
  );
}
