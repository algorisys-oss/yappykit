import { C, VIEWBOX } from './kit';

/** A page with a handwritten signature placed on its signature line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="8" width="120" height="90" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="52" y="20" width="80" height="4" rx="2" fill={C.muted} />
      <rect x="52" y="30" width="96" height="4" rx="2" fill={C.border} />
      <rect x="52" y="38" width="90" height="4" rx="2" fill={C.border} />
      <rect x="52" y="46" width="70" height="4" rx="2" fill={C.border} />
      <path
        d="M86 74 C90 58, 98 58, 96 70 C94 80, 88 80, 94 68 C100 58, 106 62, 104 72 C103 78, 110 66, 116 64 C120 63, 118 72, 124 70 C128 69, 132 64, 138 66"
        fill="none"
        stroke={C.accent}
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M82 80 H146" stroke={C.fg} stroke-width="1.5" />
      <rect x="82" y="85" width="34" height="3" rx="1.5" fill={C.muted} />
      <rect x="80" y="54" width="66" height="30" fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="3 3" />
    </svg>
  );
}
