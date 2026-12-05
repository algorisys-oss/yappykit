import { C, VIEWBOX } from './kit';

/** A page in a viewer frame: a zoom bar on top, an outline at the side and one hit highlighted. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="8" width="140" height="88" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <line x1="30" y1="22" x2="170" y2="22" stroke={C.border} stroke-width="2" />
      <rect x="38" y="12" width="22" height="6" rx="3" fill={C.accentSoft} />
      <rect x="140" y="12" width="22" height="6" rx="3" fill={C.accent} />
      <g fill={C.muted}>
        <rect x="38" y="30" width="26" height="4" rx="2" />
        <rect x="44" y="40" width="20" height="4" rx="2" />
        <rect x="44" y="50" width="16" height="4" rx="2" />
        <rect x="38" y="60" width="24" height="4" rx="2" />
      </g>
      <rect x="76" y="28" width="84" height="62" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="84" y="36" width="40" height="6" rx="3" fill={C.fg} />
      <rect x="84" y="50" width="66" height="4" rx="2" fill={C.border} />
      <rect x="104" y="47" width="22" height="10" rx="2" fill={C.accent} opacity="0.35" />
      <rect x="84" y="60" width="60" height="4" rx="2" fill={C.border} />
      <rect x="84" y="70" width="66" height="4" rx="2" fill={C.border} />
      <rect x="84" y="80" width="40" height="4" rx="2" fill={C.border} />
    </svg>
  );
}
