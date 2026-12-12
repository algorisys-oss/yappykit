import { C, MONO, VIEWBOX } from './kit';

/** A photo with an orange film-camera date in its corner. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="12" width="140" height="80" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <path d="M30 78 L70 46 L96 66 L120 50 L170 82 V92 H30 Z" fill={C.accent} opacity="0.5" />
      <circle cx="140" cy="32" r="8" fill={C.paper} />
      <text x="162" y="86" text-anchor="end" font-family={MONO} font-size="11" font-weight="700" fill="var(--zen-color-warning)">'26 12 3</text>
    </svg>
  );
}
