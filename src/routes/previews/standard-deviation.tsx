import { C, MONO, VIEWBOX } from './kit';

/** A bell curve with the mean and one standard deviation either side marked. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M70 78 V36 C78 26 92 22 100 22 C108 22 122 26 130 36 V78 Z" fill={C.accentSoft} />
      <path d="M22 78 C50 78 58 66 70 46 C80 30 90 22 100 22 C110 22 120 30 130 46 C142 66 150 78 178 78" stroke={C.accent} stroke-width="2.5" fill="none" stroke-linecap="round" />
      <path d="M20 78 h160" stroke={C.border} stroke-width="1.5" />
      <path d="M100 22 V78" stroke={C.fg} stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M70 60 h60 m-56 -3 l-4 3 l4 3 m52 -6 l4 3 l-4 3" stroke={C.fg} stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <g font-family={MONO} font-size="8.5" font-weight="700" text-anchor="middle">
        <text x="70" y="89" fill={C.muted}>−σ</text>
        <text x="100" y="89" fill={C.fg}>mean</text>
        <text x="130" y="89" fill={C.muted}>+σ</text>
      </g>
    </svg>
  );
}
