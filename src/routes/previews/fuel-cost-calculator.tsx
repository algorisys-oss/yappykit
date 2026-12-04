import { C, VIEWBOX } from './kit';

/** A fuel gauge beside a road: how much the tank empties over a trip. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M24 74 A36 36 0 0 1 96 74" fill="none" stroke={C.border} stroke-width="6" stroke-linecap="round" />
      <path d="M24 74 A36 36 0 0 1 42 43" fill="none" stroke={C.accent} stroke-width="6" stroke-linecap="round" />
      <path d="M60 74 L44 48" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <circle cx="60" cy="74" r="4" fill={C.fg} />
      <path d="M118 92 L142 12 M182 92 L158 12" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M150 86 V76 M150 62 V52 M150 38 V30 M150 20 V14" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
