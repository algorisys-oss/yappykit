import { C, MONO, VIEWBOX } from './kit';

/** A JSON tree with one branch open, one folded and a value picked out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="10" width="176" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M27 34 v44" stroke={C.border} stroke-width="1.5" />
      <rect x="32" y="58" width="150" height="15" rx="3" fill={C.accentSoft} />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="20" y="28" fill={C.muted}>▾</text>
        <text x="30" y="28" fill={C.fg}>"user"</text>
        <text x="70" y="28" fill={C.muted}>{'{3 keys}'}</text>
        <text x="36" y="46" fill={C.fg}>"name":</text>
        <text x="80" y="46" fill={C.accent}>"Ann"</text>
        <text x="36" y="69" fill={C.fg}>"id":</text>
        <text x="68" y="69" fill={C.fg}>42</text>
        <text x="30" y="87" fill={C.muted}>▸</text>
        <text x="40" y="87" fill={C.fg}>"roles"</text>
        <text x="84" y="87" fill={C.muted}>[2 items]</text>
      </g>
    </svg>
  );
}
