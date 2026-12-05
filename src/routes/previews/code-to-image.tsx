import { C, VIEWBOX } from './kit';

/** A code snippet in a window on a coloured ground, its tokens in different colours. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="4" width="160" height="96" rx="6" fill={C.accentSoft} />
      <rect x="36" y="14" width="128" height="76" rx="5" fill={C.fg} />
      <circle cx="46" cy="23" r="2.5" fill={C.accent} />
      <circle cx="54" cy="23" r="2.5" fill={C.muted} />
      <circle cx="62" cy="23" r="2.5" fill={C.border} />
      <rect x="46" y="36" width="20" height="5" rx="2" fill={C.accent} />
      <rect x="70" y="36" width="34" height="5" rx="2" fill={C.paper} />
      <rect x="54" y="48" width="16" height="5" rx="2" fill={C.muted} />
      <rect x="74" y="48" width="46" height="5" rx="2" fill={C.accentSoft} />
      <rect x="54" y="60" width="28" height="5" rx="2" fill={C.paper} />
      <rect x="86" y="60" width="18" height="5" rx="2" fill={C.accent} />
      <rect x="46" y="72" width="8" height="5" rx="2" fill={C.paper} />
    </svg>
  );
}
