import { C, VIEWBOX, MONO } from './kit';

/** A mouse button being clicked, with a clicks-per-second count. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="14" width="44" height="72" rx="22" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <path d="M40 42 h44 M62 14 v28" stroke={C.border} stroke-width="2" />
      <path d="M44 38 v-6 a18 18 0 0 1 16 -16 h0 v22 z" fill={C.accent} />
      {[0, 1, 2].map((i) => (
        <path d={`M${30 - i * 6} ${24 + i * 8} l-8 -2`} stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      ))}
      <text x="140" y="52" text-anchor="middle" font-family={MONO} font-size="26" font-weight="700" fill={C.fg}>
        8.4
      </text>
      <text x="140" y="70" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>
        clicks/s
      </text>
    </svg>
  );
}
