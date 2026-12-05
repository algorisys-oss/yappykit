import { C, VIEWBOX } from './kit';

/** A document's information label, wiped clean. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="12" width="60" height="80" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="28" y="28" width="40" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="38" width="32" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="48" width="36" height="4" rx="2" fill={C.muted} />
      <rect x="104" y="22" width="80" height="60" rx="4" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <rect x="114" y="34" width="22" height="6" rx="2" fill={C.muted} />
      <path d="M142 37h32" stroke={C.fg} stroke-width="6" stroke-linecap="round" opacity="0.25" />
      <rect x="114" y="50" width="22" height="6" rx="2" fill={C.muted} />
      <path d="M142 53h26" stroke={C.fg} stroke-width="6" stroke-linecap="round" opacity="0.25" />
      <rect x="114" y="66" width="22" height="6" rx="2" fill={C.muted} />
      <path d="M142 69h30" stroke={C.fg} stroke-width="6" stroke-linecap="round" opacity="0.25" />
      <path d="M136 30l40 44" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
