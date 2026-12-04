import { C, MONO, VIEWBOX } from './kit';

/** One address split into its owner, repository, branch and path. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="18" y="27" fill={C.muted}>github.com/</text>
        <text x="76" y="27" fill={C.accent}>o/r</text>
        <text x="93" y="27" fill={C.muted}>/blob/</text>
        <text x="124" y="27" fill={C.fg}>main/a.ts</text>
      </g>
      <path d="M100 38 v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="50" width="180" height="44" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="20" y="66" fill={C.muted}>owner</text>
        <text x="62" y="66" fill={C.fg}>o</text>
        <text x="100" y="66" fill={C.muted}>ref</text>
        <text x="130" y="66" fill={C.fg}>main</text>
        <text x="20" y="84" fill={C.muted}>repo</text>
        <text x="62" y="84" fill={C.fg}>r</text>
        <text x="100" y="84" fill={C.muted}>path</text>
        <text x="130" y="84" fill={C.fg}>a.ts</text>
      </g>
    </svg>
  );
}
