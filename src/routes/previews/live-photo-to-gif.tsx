import { C, VIEWBOX, MONO } from './kit';

/** The Live Photo rings becoming a looping GIF. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="46" cy="52" r="24" fill="none" stroke={C.muted} stroke-width="2" stroke-dasharray="2 3" />
      <circle cx="46" cy="52" r="15" fill="none" stroke={C.fg} stroke-width="2" />
      <circle cx="46" cy="52" r="6" fill={C.fg} />
      <path d="M78 52 h18 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="106" y="26" width="76" height="52" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="144" y="58" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.accent}>GIF</text>
      <path d="M124 70 a20 6 0 1 0 40 0" fill="none" stroke={C.accent} stroke-width="1.5" />
    </svg>
  );
}
