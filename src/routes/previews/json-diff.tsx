import { C, MONO, VIEWBOX } from './kit';

/** Three changes between two JSON documents, one per path. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="12" width="176" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="22" y="34" fill={C.fg}>~ $.plan</text>
        <text x="86" y="34" fill={C.muted}>"free"</text>
        <text x="124" y="34" fill={C.accent}>"pro"</text>
        <rect x="14" y="42" width="172" height="16" fill={C.accentSoft} />
        <text x="22" y="54" fill={C.fg}>+ $.seats</text>
        <text x="124" y="54" fill={C.accent}>5</text>
        <rect x="14" y="62" width="172" height="16" fill={C.border} />
        <text x="22" y="74" fill={C.fg}>− $.trial</text>
        <text x="124" y="74" fill={C.muted}>true</text>
      </g>
    </svg>
  );
}
