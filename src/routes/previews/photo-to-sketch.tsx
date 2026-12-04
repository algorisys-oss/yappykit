import { C, VIEWBOX } from './kit';

/** A photo, and the same scene as grey pencil strokes on white paper. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="38" cy="40" r="8" fill={C.accent} />
      <path d="M16 80 L44 54 L62 68 L88 50 V80 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M130 40 A8 8 0 1 1 146 40 A8 8 0 1 1 130 41" fill="none" stroke={C.muted} stroke-width="1.2" />
      <path d="M131 42 A7 8 0 0 0 145 39" fill="none" stroke={C.muted} stroke-width="0.8" />
      <path d="M116 80 L144 54 L162 68 L188 50" fill="none" stroke={C.muted} stroke-width="1.4" stroke-linecap="round" />
      <path d="M118 79 L144 56 L161 70 L186 53" fill="none" stroke={C.muted} stroke-width="0.7" />
      <path d="M140 64 L146 60 M146 70 L154 64 M168 64 L176 58" stroke={C.muted} stroke-width="0.8" stroke-linecap="round" />
    </svg>
  );
}
