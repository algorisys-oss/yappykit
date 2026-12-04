import { C, VIEWBOX } from './kit';

/** A photo, and the same shapes as a grey relief lit from the top left. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="38" cy="40" r="8" fill={C.accent} />
      <path d="M16 80 L44 54 L62 68 L88 50 V80 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="20" width="76" height="62" rx="4" fill={C.border} stroke={C.fg} stroke-width="2" />
      <circle cx="139" cy="41" r="8" fill="none" stroke={C.muted} stroke-width="2" />
      <circle cx="137" cy="39" r="8" fill="none" stroke={C.paper} stroke-width="2" />
      <path d="M117 80 L145 54 L163 68 L188 50" fill="none" stroke={C.muted} stroke-width="2" />
      <path d="M115 78 L143 52 L161 66 L186 48" fill="none" stroke={C.paper} stroke-width="2" />
    </svg>
  );
}
