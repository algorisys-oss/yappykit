import { C, MONO, VIEWBOX } from './kit';

/** HTML tags going in, plain Markdown coming out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="10" font-weight="700">
        <rect x="12" y="12" width="176" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="20" y="33" fill={C.muted}>&lt;b&gt;</text>
        <text x="44" y="33" fill={C.fg}>Save</text>
        <text x="72" y="33" fill={C.muted}>&lt;/b&gt;</text>
        <text x="102" y="33" fill={C.muted}>&lt;a href&gt;</text>
        <path d="M100 50 v8 m-3.5 -3.5 l3.5 3.5 l3.5 -3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="12" y="62" width="176" height="30" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="20" y="81" fill={C.accent}>**</text>
        <text x="32" y="81" fill={C.fg}>Save</text>
        <text x="56" y="81" fill={C.accent}>**</text>
        <text x="80" y="81" fill={C.accent}>[</text>
        <text x="88" y="81" fill={C.fg}>docs</text>
        <text x="112" y="81" fill={C.accent}>](url)</text>
      </g>
    </svg>
  );
}
