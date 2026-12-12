import { C, MONO, VIEWBOX } from './kit';

/** An MP3 file becoming an M4R ringtone. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M26 16 h34 l12 12 v60 h-46 z" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="49" y="62" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.muted}>MP3</text>
      <path d="M86 52 H112 M104 44 L112 52 L104 60" fill="none" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" />
      <path d="M128 16 h34 l12 12 v60 h-46 z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="151" y="62" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.accent}>M4R</text>
    </svg>
  );
}
