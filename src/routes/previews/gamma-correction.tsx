import { C, VIEWBOX } from './kit';

/** A tone curve: the straight line of no change, and the gamma curve bowed above it with both ends pinned. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="gamma-correction-preview-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color={C.fg} />
          <stop offset="1" stop-color={C.paper} />
        </linearGradient>
      </defs>
      <rect x="52" y="8" width="96" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M52 88 L148 8" stroke={C.muted} stroke-width="1.5" stroke-dasharray="4 3" />
      <path d="M52 88 C62 40 96 16 148 8" fill="none" stroke={C.accent} stroke-width="3" />
      <circle cx="52" cy="88" r="3.5" fill={C.accent} />
      <circle cx="148" cy="8" r="3.5" fill={C.accent} />
      <circle cx="100" cy="27" r="3" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M100 47 V33" stroke={C.accent} stroke-width="1.5" stroke-linecap="round" />
      <rect x="52" y="92" width="96" height="6" rx="1" fill="url(#gamma-correction-preview-g)" stroke={C.border} />
    </svg>
  );
}
