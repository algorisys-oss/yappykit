import { C, MONO, VIEWBOX } from './kit';

/** The same data as YAML on the left and JSON on the right, with arrows both ways. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="78" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="16" y="32" fill={C.fg}>name: web</text>
        <text x="16" y="48" fill={C.fg}>ports:</text>
        <text x="22" y="62" fill={C.muted}>- 80</text>
        <text x="22" y="76" fill={C.muted}>- 443</text>
      </g>
      <path d="M92 44 h16 m-5 -4 l5 4 l-5 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M108 60 h-16 m5 -4 l-5 4 l5 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="114" y="14" width="78" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="120" y="32" fill={C.muted}>{'{'}</text>
        <text x="126" y="46" fill={C.accent}>"name"</text>
        <text x="160" y="46" fill={C.fg}>:"web"</text>
        <text x="126" y="60" fill={C.accent}>"ports"</text>
        <text x="126" y="74" fill={C.fg}>[80,443]</text>
        <text x="120" y="86" fill={C.muted}>{'}'}</text>
      </g>
    </svg>
  );
}
