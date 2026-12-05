import { C, VIEWBOX } from './kit';

/** A screenshot on a phone: rounded screen, a camera island, side buttons. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="73" y="22" width="3" height="10" rx="1.5" fill={C.muted} />
      <rect x="124" y="28" width="3" height="16" rx="1.5" fill={C.muted} />
      <rect x="75" y="4" width="50" height="96" rx="10" fill={C.fg} />
      <rect x="79" y="8" width="42" height="88" rx="7" fill={C.paper} />
      <rect x="92" y="12" width="16" height="5" rx="2.5" fill={C.fg} />
      <rect x="84" y="26" width="24" height="5" rx="2" fill={C.accent} />
      <rect x="84" y="36" width="32" height="22" rx="3" fill={C.accentSoft} />
      <rect x="84" y="64" width="32" height="4" rx="2" fill={C.border} />
      <rect x="84" y="72" width="26" height="4" rx="2" fill={C.border} />
    </svg>
  );
}
