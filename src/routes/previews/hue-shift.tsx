import { C, VIEWBOX } from './kit';

/** A colour wheel with an arrow turning half way round: a colour swaps places with its opposite. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="100" cy="52" r="34" fill="none" stroke={C.border} stroke-width="12" />
      <path d="M100 18 A34 34 0 0 1 134 52" fill="none" stroke={C.accent} stroke-width="12" />
      <path d="M100 86 A34 34 0 0 1 66 52" fill="none" stroke={C.accentSoft} stroke-width="12" />
      <path d="M100 52 L122 30" stroke={C.muted} stroke-width="2" stroke-dasharray="3 3" />
      <path d="M100 52 L78 74" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <circle cx="100" cy="52" r="3" fill={C.fg} />
      <rect x="20" y="40" width="24" height="24" rx="4" fill={C.accent} />
      <rect x="156" y="40" width="24" height="24" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
    </svg>
  );
}
