import { C, VIEWBOX } from './kit';

/** One bar split by what takes the space, and the biggest part called out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="24" width="168" height="22" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="17" y="25" width="104" height="20" rx="3" fill={C.accent} />
      <rect x="121" y="25" width="30" height="20" fill={C.accentSoft} />
      <rect x="151" y="25" width="18" height="20" fill={C.muted} opacity="0.5" />
      <rect x="16" y="60" width="10" height="10" rx="2" fill={C.accent} />
      <rect x="32" y="62" width="44" height="6" rx="2" fill={C.fg} />
      <rect x="16" y="78" width="10" height="10" rx="2" fill={C.accentSoft} stroke={C.border} />
      <rect x="32" y="80" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="110" y="60" width="10" height="10" rx="2" fill={C.muted} opacity="0.5" />
      <rect x="126" y="62" width="36" height="6" rx="2" fill={C.muted} />
    </svg>
  );
}
