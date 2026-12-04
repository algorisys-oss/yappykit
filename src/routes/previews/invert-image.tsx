import { C, VIEWBOX } from './kit';

/** A light picture and its negative, dark where it was light. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="16" width="76" height="72" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="40" cy="40" r="10" fill={C.fg} />
      <path d="M16 86 L46 58 L64 72 L88 54 V86 Z" fill={C.muted} />
      <path d="M96 52 H106 M101 47 L106 52 L101 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="16" width="76" height="72" rx="5" fill={C.fg} stroke={C.fg} stroke-width="2" />
      <circle cx="138" cy="40" r="10" fill={C.paper} />
      <path d="M114 86 L144 58 L162 72 L186 54 V86 Z" fill={C.border} />
    </svg>
  );
}
