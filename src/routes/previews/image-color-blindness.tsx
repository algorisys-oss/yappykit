import { C, VIEWBOX } from './kit';

/** A status chart with two clearly different colours, and the same chart where the two have become one muddy shade. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="14" width="80" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="26" y="50" width="12" height="30" rx="1" fill={C.accent} />
      <rect x="44" y="34" width="12" height="46" rx="1" fill={C.fg} />
      <rect x="62" y="58" width="12" height="22" rx="1" fill={C.accent} />
      <circle cx="30" cy="26" r="5" fill={C.accent} />
      <circle cx="46" cy="26" r="5" fill={C.fg} />
      <path d="M96 52 H106 M101 47 L106 52 L101 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="108" y="14" width="80" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="120" y="50" width="12" height="30" rx="1" fill={C.muted} />
      <rect x="138" y="34" width="12" height="46" rx="1" fill={C.muted} opacity="0.85" />
      <rect x="156" y="58" width="12" height="22" rx="1" fill={C.muted} />
      <circle cx="124" cy="26" r="5" fill={C.muted} />
      <circle cx="140" cy="26" r="5" fill={C.muted} opacity="0.85" />
    </svg>
  );
}
