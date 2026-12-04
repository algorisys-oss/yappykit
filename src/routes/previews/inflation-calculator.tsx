import { C, VIEWBOX } from './kit';

/** A price climbing year on year while the same note buys a little less each time. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 90 H180" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="30" y="34" width="24" height="56" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="70" y="44" width="24" height="46" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="110" y="54" width="24" height="36" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="150" y="62" width="24" height="28" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M42 30 L82 24 L122 16 L162 8" stroke={C.fg} stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="4 3" />
      <circle cx="162" cy="8" r="3.5" fill={C.fg} />
    </svg>
  );
}
