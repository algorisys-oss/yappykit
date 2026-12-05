import { C, VIEWBOX, MONO } from './kit';

/** A webcam, and a video frame with the red-dot record mark and a time. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="46" cy="44" r="24" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="46" cy="44" r="12" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <circle cx="46" cy="44" r="4" fill={C.fg} />
      <path d="M46 68v12M32 86h28" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      <rect x="92" y="18" width="94" height="66" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <circle cx="139" cy="46" r="11" fill={C.border} />
      <path d="M120 78a19 15 0 0 1 38 0" fill={C.border} />
      <circle cx="104" cy="30" r="5" fill={C.accent} />
      <text x="114" y="35" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>
        1:05
      </text>
    </svg>
  );
}
