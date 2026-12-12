import { C, VIEWBOX } from './kit';

/** A note and a picture combined into a video with a play button. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="30" cy="66" r="8" fill={C.muted} />
      <path d="M38 66 V30 L54 26 V36 L38 40" fill="none" stroke={C.muted} stroke-width="3" stroke-linejoin="round" />
      <text x="70" y="58" font-size="16" fill={C.muted}>+</text>
      <rect x="84" y="32" width="28" height="34" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <path d="M118 49 H130 M124 43 L130 49 L124 55" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="138" y="22" width="52" height="56" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M158 40 L174 50 L158 60 Z" fill={C.accent} />
    </svg>
  );
}
