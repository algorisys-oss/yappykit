import { C, VIEWBOX } from './kit';

/** A grey photo, a single tint colour, and the same photo washed in that colour with its light and shade kept. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="70" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="36" cy="40" r="8" fill={C.border} />
      <path d="M16 80 L42 56 L58 68 L82 50 V80 Z" fill={C.muted} />
      <circle cx="100" cy="51" r="8" fill={C.accent} />
      <rect x="116" y="20" width="70" height="62" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="138" cy="40" r="8" fill={C.paper} />
      <path d="M118 80 L144 56 L160 68 L184 50 V80 Z" fill={C.accent} />
    </svg>
  );
}
