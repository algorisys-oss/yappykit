import { C, VIEWBOX } from './kit';

/** A slide filling a dark screen, with a page counter and a running timer in the corners. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="8" width="156" height="88" rx="6" fill={C.fg} />
      <rect x="40" y="18" width="120" height="68" rx="3" fill={C.paper} />
      <rect x="54" y="30" width="62" height="8" rx="4" fill={C.accent} />
      <rect x="54" y="46" width="88" height="5" rx="2.5" fill={C.border} />
      <rect x="54" y="57" width="74" height="5" rx="2.5" fill={C.border} />
      <rect x="54" y="68" width="80" height="5" rx="2.5" fill={C.border} />
      <circle cx="160" cy="88" r="4" fill="none" stroke={C.paper} stroke-width="1.5" />
      <path d="M160 86v2.5l1.5 1" stroke={C.paper} stroke-width="1.2" fill="none" />
      <rect x="30" y="86" width="16" height="5" rx="2.5" fill={C.muted} />
      <path d="M150 52l8-6v12z" fill={C.accent} opacity="0.7" />
    </svg>
  );
}
