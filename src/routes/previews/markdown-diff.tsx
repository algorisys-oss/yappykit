import { C, MONO, VIEWBOX } from './kit';

/** Two versions of a Markdown line: one removed, one added, the rest unchanged. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="12" width="176" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="10" font-weight="700">
        <text x="22" y="30" fill={C.muted}># Setup</text>
        <rect x="14" y="38" width="172" height="16" fill={C.border} />
        <text x="22" y="50" fill={C.fg}>− Run</text>
        <text x="62" y="50" fill={C.muted}>npm i</text>
        <rect x="14" y="56" width="172" height="16" fill={C.accentSoft} />
        <text x="22" y="68" fill={C.fg}>+ Run</text>
        <text x="62" y="68" fill={C.accent}>pnpm add</text>
        <text x="22" y="86" fill={C.muted}>Then start.</text>
      </g>
    </svg>
  );
}
