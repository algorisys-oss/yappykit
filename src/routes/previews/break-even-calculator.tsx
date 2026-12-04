import { C, VIEWBOX } from './kit';

/** Revenue rising to cross total costs: the crossing point is break-even. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M24 88 H180 M24 88 V14" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M24 56 L176 24" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" />
      <path d="M24 88 L176 16" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M100 40 V88" stroke={C.fg} stroke-width="1.5" stroke-dasharray="2 2" />
      <circle cx="100" cy="40" r="5" fill={C.paper} stroke={C.accent} stroke-width="2.5" />
    </svg>
  );
}
