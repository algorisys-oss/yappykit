import { C, MONO, VIEWBOX } from './kit';

/** A CSV with one ragged row flagged by row and line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="58" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="14" y="36" width="172" height="14" rx="3" fill={C.accentSoft} />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="20" y="28" fill={C.muted}>name,email,phone</text>
        <text x="20" y="46" fill={C.fg}>Ann,ann@example.com</text>
        <text x="20" y="62" fill={C.muted}>Bo,bo@example.com,555</text>
      </g>
      <rect x="10" y="76" width="180" height="20" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="20" y="90" font-family={MONO} font-size="8" font-weight="700" fill={C.accent}>
        Row 2 (line 2) has 2 cells; header 3
      </text>
    </svg>
  );
}
