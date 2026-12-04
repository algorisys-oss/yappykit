import { C, MONO, VIEWBOX } from './kit';

/** Links lifted out of a paragraph into a tidy list of addresses. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="76" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="18" y="26" width="58" height="6" rx="2" fill={C.border} />
      <rect x="18" y="40" width="22" height="6" rx="2" fill={C.accent} />
      <rect x="44" y="40" width="32" height="6" rx="2" fill={C.border} />
      <rect x="18" y="54" width="40" height="6" rx="2" fill={C.border} />
      <rect x="18" y="68" width="30" height="6" rx="2" fill={C.border} />
      <rect x="52" y="68" width="24" height="6" rx="2" fill={C.accent} />
      <path d="M92 52 h10 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="108" y="14" width="82" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        <text x="116" y="34">https://a…</text>
        <text x="116" y="54">#install</text>
        <text x="116" y="74">logo.png</text>
      </g>
      <path d="M116 41 h64 M116 61 h64" stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
