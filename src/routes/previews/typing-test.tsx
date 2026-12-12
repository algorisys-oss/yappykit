import { C, VIEWBOX, MONO } from './kit';

/** Words being typed, with a caret, a mistake and a speed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="18" width="168" height="44" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="26" y="45" font-family={MONO} font-size="13">
        <tspan fill={C.fg}>the quick </tspan>
        <tspan fill="var(--zen-color-error)">v</tspan>
        <tspan fill={C.fg}>row</tspan>
        <tspan fill={C.muted}>n fox</tspan>
      </text>
      <rect x="128" y="49" width="8" height="2" fill={C.accent} />
      <text x="100" y="90" text-anchor="middle" font-family={MONO} font-size="18" font-weight="700" fill={C.accent}>72 wpm</text>
    </svg>
  );
}
