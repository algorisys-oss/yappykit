import { C, VIEWBOX, MONO } from './kit';

/** One word on its focus letter, between guide marks, with a speed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="22" width="160" height="50" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M100 26 v8 M100 60 v8" stroke={C.muted} stroke-width="1.5" />
      <text x="100" y="54" text-anchor="middle" font-family={MONO} font-size="20" fill={C.fg}>
        <tspan>re</tspan>
        <tspan fill="var(--zen-color-error)">a</tspan>
        <tspan>ding</tspan>
      </text>
      <rect x="20" y="82" width="160" height="4" rx="2" fill={C.border} />
      <rect x="20" y="82" width="64" height="4" rx="2" fill={C.accent} />
      <text x="180" y="100" text-anchor="end" font-family={MONO} font-size="9" fill={C.muted}>300 wpm</text>
    </svg>
  );
}
