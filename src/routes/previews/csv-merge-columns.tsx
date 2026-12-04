import { C, MONO, VIEWBOX } from './kit';

/** Two columns joined into one. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <rect x="10" y="14" width="50" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="66" y="14" width="56" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="18" y="32" fill={C.muted}>first</text>
        <text x="18" y="54" fill={C.fg}>Ann</text>
        <text x="18" y="74" fill={C.fg}>Bayo</text>
        <text x="74" y="32" fill={C.muted}>last</text>
        <text x="74" y="54" fill={C.fg}>Lee</text>
        <text x="74" y="74" fill={C.fg}>Okafor</text>
        <path d="M126 52 h10 m-4 -4 l4 4 l-4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="140" y="14" width="52" height="76" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="146" y="32" fill={C.muted}>name</text>
        <text x="146" y="54" fill={C.fg}>Ann Lee</text>
        <text x="146" y="74" fill={C.fg} font-size="7">Bayo Okafor</text>
      </g>
    </svg>
  );
}
