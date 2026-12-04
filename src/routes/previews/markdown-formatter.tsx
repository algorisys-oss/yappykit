import { C, MONO, VIEWBOX } from './kit';

/** Mixed list markers and a crowded heading, then the same lines made consistent. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="10" y="14" width="84" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="18" y="34" fill={C.muted}>##Notes</text>
        <text x="18" y="52" fill={C.muted}>* one</text>
        <text x="18" y="66" fill={C.muted}>+ two</text>
        <text x="18" y="80" fill={C.muted}>- three</text>
        <path d="M99 52 h8 m-3 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="112" y="14" width="78" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="120" y="34" fill={C.fg}>## Notes</text>
        <text x="120" y="52" fill={C.accent}>-</text>
        <text x="132" y="52" fill={C.fg}>one</text>
        <text x="120" y="66" fill={C.accent}>-</text>
        <text x="132" y="66" fill={C.fg}>two</text>
        <text x="120" y="80" fill={C.accent}>-</text>
        <text x="132" y="80" fill={C.fg}>three</text>
      </g>
    </svg>
  );
}
