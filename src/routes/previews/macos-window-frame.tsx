import { C, VIEWBOX } from './kit';

/** A screenshot in a window with three round buttons and a centred title. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="10" width="140" height="86" rx="7" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M30 28 H170" stroke={C.border} stroke-width="2" />
      <circle cx="42" cy="19" r="3.5" fill={C.accent} />
      <circle cx="53" cy="19" r="3.5" fill={C.muted} />
      <circle cx="64" cy="19" r="3.5" fill={C.border} />
      <rect x="84" y="16" width="32" height="6" rx="3" fill={C.border} />
      <path d="M44 84 L76 50 L96 70 L110 60 L156 84 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
    </svg>
  );
}
