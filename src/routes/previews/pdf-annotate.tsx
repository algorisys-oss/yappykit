import { C, VIEWBOX } from './kit';

/** A page of text with one line highlighted, a phrase boxed, an arrow and a note. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="8" width="104" height="90" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="40" y="20" width="84" height="4" rx="2" fill={C.muted} />
      <rect x="38" y="30" width="72" height="10" rx="1" fill={C.accentSoft} />
      <rect x="40" y="33" width="68" height="4" rx="2" fill={C.muted} />
      <rect x="40" y="46" width="80" height="4" rx="2" fill={C.muted} />
      <rect x="40" y="56" width="60" height="4" rx="2" fill={C.muted} />
      <rect x="66" y="52" width="38" height="12" fill="none" stroke={C.accent} stroke-width="2" />
      <rect x="40" y="70" width="76" height="4" rx="2" fill={C.muted} />
      <rect x="40" y="80" width="50" height="4" rx="2" fill={C.muted} />
      <path d="M156 34 L114 54" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M114 54 L124 53 M114 54 L120 46" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <rect x="140" y="16" width="44" height="18" rx="2" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
      <rect x="146" y="23" width="32" height="3" rx="1.5" fill={C.accent} />
    </svg>
  );
}
