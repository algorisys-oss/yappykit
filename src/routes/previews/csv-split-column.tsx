import { C, MONO, VIEWBOX } from './kit';

/** One column cut on a space into two. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <rect x="8" y="14" width="66" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="14" y="32" fill={C.muted}>full name</text>
        <text x="14" y="54" fill={C.fg}>Ann<tspan fill={C.accent}>|</tspan>Lee</text>
        <text x="14" y="74" fill={C.fg}>Bo<tspan fill={C.accent}>|</tspan>Okafor</text>
        <path d="M78 52 h10 m-4 -4 l4 4 l-4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="92" y="14" width="44" height="76" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <rect x="140" y="14" width="52" height="76" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="98" y="32" fill={C.muted}>first</text>
        <text x="98" y="54" fill={C.fg}>Ann</text>
        <text x="98" y="74" fill={C.fg}>Bo</text>
        <text x="146" y="32" fill={C.muted}>last</text>
        <text x="146" y="54" fill={C.fg}>Lee</text>
        <text x="146" y="74" fill={C.fg}>Okafor</text>
      </g>
    </svg>
  );
}
