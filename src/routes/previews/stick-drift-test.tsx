import { C, VIEWBOX } from './kit';

/** A stick's circle with deadzone rings and the dot resting off centre. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="100" cy="52" r="40" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <circle cx="100" cy="52" r="6" fill="none" stroke={C.muted} stroke-dasharray="2 2" />
      <circle cx="100" cy="52" r="16" fill="none" stroke={C.muted} stroke-dasharray="3 3" />
      <path d="M60 52 h80 M100 12 v80" stroke={C.border} stroke-width="1" />
      <circle cx="122" cy="38" r="7" fill={C.accent} />
      <path d="M102 50 L116 41" stroke={C.accent} stroke-width="2" stroke-dasharray="3 2" />
    </svg>
  );
}
