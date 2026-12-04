import { C, VIEWBOX } from './kit';

/** Three sales tiers, each paying a steeper rate than the one before. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 88 H180" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M20 88 L72 76 L128 52 L180 18" stroke={C.accent} stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M72 30 V88 M128 30 V88" stroke={C.muted} stroke-width="1.5" stroke-dasharray="2 2" />
      <rect x="28" y="94" width="36" height="5" rx="2.5" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="82" y="94" width="36" height="5" rx="2.5" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="138" y="94" width="36" height="5" rx="2.5" fill={C.accent} />
    </svg>
  );
}
