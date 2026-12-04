import { C, MONO, VIEWBOX } from './kit';

/** Markdown source on the left, the same lines rendered on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="84" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="18" y="32" fill={C.accent}># Title</text>
        <text x="18" y="50" fill={C.muted}>**bold**</text>
        <text x="18" y="66" fill={C.muted}>- one</text>
        <text x="18" y="80" fill={C.muted}>- two</text>
      </g>
      <path d="M99 52 h8 m-3 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="112" y="14" width="78" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="120" y="33" fill={C.fg} font-size="13" font-weight="800">Title</text>
      <path d="M120 38 h62" stroke={C.border} stroke-width="1.5" />
      <rect x="120" y="44" width="30" height="7" rx="2" fill={C.fg} />
      <circle cx="123" cy="63" r="2" fill={C.fg} />
      <rect x="129" y="60" width="26" height="6" rx="2" fill={C.muted} />
      <circle cx="123" cy="77" r="2" fill={C.fg} />
      <rect x="129" y="74" width="20" height="6" rx="2" fill={C.muted} />
    </svg>
  );
}
