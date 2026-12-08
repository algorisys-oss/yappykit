import { C, VIEWBOX } from './kit';

/** A web page split down the middle: light on the left, dark on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="12" width="152" height="80" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M100 13h71a4 4 0 0 1 4 4v70a4 4 0 0 1-4 4h-71z" fill={C.fg} />
      <rect x="36" y="26" width="52" height="7" rx="2" fill={C.fg} />
      <rect x="36" y="42" width="56" height="5" rx="2" fill={C.muted} />
      <rect x="36" y="53" width="44" height="5" rx="2" fill={C.muted} />
      <rect x="36" y="64" width="50" height="5" rx="2" fill={C.accent} />
      <rect x="112" y="26" width="52" height="7" rx="2" fill={C.paper} />
      <rect x="112" y="42" width="56" height="5" rx="2" fill={C.muted} />
      <rect x="112" y="53" width="44" height="5" rx="2" fill={C.muted} />
      <rect x="112" y="64" width="50" height="5" rx="2" fill={C.accent} />
      <circle cx="160" cy="80" r="6" fill={C.paper} />
      <circle cx="163" cy="78" r="5" fill={C.fg} />
    </svg>
  );
}
