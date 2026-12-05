import { C, VIEWBOX } from './kit';

/** A stack of pictures passing through three steps into one ZIP. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="30" width="40" height="32" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="20" y="24" width="40" height="32" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="26" y="18" width="40" height="32" rx="3" fill={C.paper} stroke={C.muted} stroke-width="2" />
      <path d="M31 44 L41 32 L48 40 L53 35 L61 44 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M74 52 H134" stroke={C.muted} stroke-width="2" stroke-dasharray="3 4" />
      <circle cx="86" cy="52" r="8" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <circle cx="104" cy="52" r="8" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <circle cx="122" cy="52" r="8" fill={C.accent} />
      <path d="M130 46 L136 52 L130 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="146" y="30" width="38" height="46" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M165 30 V58" stroke={C.accent} stroke-width="2" stroke-dasharray="3 3" />
      <rect x="160" y="58" width="10" height="10" rx="2" fill={C.accent} />
    </svg>
  );
}
