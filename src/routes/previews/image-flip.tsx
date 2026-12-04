import { C, VIEWBOX } from './kit';

/** A picture and its mirror image either side of a dashed axis. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="18" width="66" height="68" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M30 76 L48 50 L60 64 L68 56 L80 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="40" cy="34" r="6" fill={C.accent} />
      <path d="M100 10 V94" stroke={C.muted} stroke-width="1.5" stroke-dasharray="4 4" />
      <rect x="112" y="18" width="66" height="68" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M170 76 L152 50 L140 64 L132 56 L120 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="160" cy="34" r="6" fill={C.accent} />
      <path d="M84 98 Q100 104 116 98" fill="none" stroke={C.accent} stroke-width="1.5" stroke-linecap="round" />
      <path d="M111 95 L116 98 L111 101" fill="none" stroke={C.accent} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
