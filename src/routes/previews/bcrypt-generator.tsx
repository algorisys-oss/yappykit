import { C, VIEWBOX, MONO } from './kit';

/** A padlock beside a bcrypt hash split into its parts. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M40 46 v-10 a14 14 0 0 1 28 0 v10" fill="none" stroke={C.fg} stroke-width="4" />
      <rect x="32" y="46" width="44" height="34" rx="5" fill={C.accent} />
      <circle cx="54" cy="60" r="4" fill={C.paper} />
      <rect x="52" y="62" width="4" height="9" fill={C.paper} />
      <text x="90" y="48" font-family={MONO} font-size="11">
        <tspan fill={C.muted}>$2b$</tspan>
        <tspan fill={C.accent} font-weight="700">12</tspan>
        <tspan fill={C.muted}>$</tspan>
      </text>
      <text x="90" y="64" font-family={MONO} font-size="11" fill={C.fg}>N9qo8uLO</text>
      <text x="90" y="80" font-family={MONO} font-size="11" fill={C.muted}>ickgx2ZM…</text>
    </svg>
  );
}
