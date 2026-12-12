import { C, VIEWBOX } from './kit';

/** A record with ranked bars beside it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="56" cy="52" r="34" fill={C.fg} />
      <circle cx="56" cy="52" r="22" fill="none" stroke={C.muted} stroke-width="1.5" opacity="0.6" />
      <circle cx="56" cy="52" r="9" fill={C.accent} />
      <rect x="104" y="24" width="80" height="10" rx="3" fill={C.accent} />
      <rect x="104" y="42" width="60" height="10" rx="3" fill={C.accent} opacity="0.75" />
      <rect x="104" y="60" width="44" height="10" rx="3" fill={C.accent} opacity="0.5" />
      <rect x="104" y="78" width="30" height="10" rx="3" fill={C.accent} opacity="0.3" />
    </svg>
  );
}
