import { C, MONO, VIEWBOX } from './kit';

/** Size against screen width: flat, a straight climb, flat again. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 84 H186 M20 84 V12" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M60 18 V84 M150 18 V84" stroke={C.border} stroke-width="1" stroke-dasharray="3 3" />
      <path d="M22 70 H60 L150 32 H184" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="60" cy="70" r="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <circle cx="150" cy="32" r="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="40" y="62" text-anchor="middle" font-family={MONO} font-size="9" fill={C.fg}>
        16px
      </text>
      <text x="168" y="24" text-anchor="middle" font-family={MONO} font-size="9" fill={C.fg}>
        20px
      </text>
      <text x="60" y="96" text-anchor="middle" font-family={MONO} font-size="8" fill={C.muted}>
        375
      </text>
      <text x="150" y="96" text-anchor="middle" font-family={MONO} font-size="8" fill={C.muted}>
        1280
      </text>
    </svg>
  );
}
