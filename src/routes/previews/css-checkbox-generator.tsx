import { C, VIEWBOX } from './kit';

/** A ticked custom checkbox and an empty one, with labels. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="50" y="22" width="24" height="24" rx="6" fill={C.accent} />
      <path d="M56 34 l5 5 l9 -10" fill="none" stroke={C.paper} stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="84" y="30" width="66" height="8" rx="4" fill={C.muted} />
      <rect x="51" y="59" width="22" height="22" rx="6" fill="none" stroke={C.accent} stroke-width="2.5" />
      <rect x="84" y="66" width="50" height="8" rx="4" fill={C.border} />
    </svg>
  );
}
