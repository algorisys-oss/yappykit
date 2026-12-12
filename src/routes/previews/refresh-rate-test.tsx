import { C, VIEWBOX, MONO } from './kit';

/** A screen showing a refresh rate, with evenly spaced frame ticks beneath. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="12" width="120" height="66" rx="5" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <text x="100" y="54" text-anchor="middle" font-family={MONO} font-size="22" font-weight="700" fill={C.accent}>
        144 Hz
      </text>
      <path d="M86 92 h28 M100 78 v14" stroke={C.border} stroke-width="2.5" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect x={52 + i * 13} y="84" width="6" height="4" rx="1" fill={C.muted} />
      ))}
    </svg>
  );
}
