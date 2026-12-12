import { C, VIEWBOX } from './kit';

/** An easing curve with its two handles. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="60" y="12" width="80" height="80" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <path d="M60 92 L74 92 M140 12 L112 12" stroke={C.muted} stroke-width="1.5" />
      <path d="M60 92 C74 92 112 12 140 12" fill="none" stroke={C.accent} stroke-width="3" />
      <circle cx="74" cy="92" r="5" fill="var(--zen-color-error)" />
      <circle cx="112" cy="12" r="5" fill="var(--zen-color-success)" />
    </svg>
  );
}
