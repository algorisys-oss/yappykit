import { C, VIEWBOX, MONO } from './kit';

/** Indented code squeezed into one dense line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <text x="18" y="26" font-family={MONO} font-size="9" fill={C.fg}>
        <tspan x="18" dy="0">function add(a, b) {'{'}</tspan>
        <tspan x="28" dy="12">return a + b;</tspan>
        <tspan x="18" dy="12">{'}'}</tspan>
      </text>
      <path d="M100 30 h16 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="22" width="60" height="16" rx="3" fill={C.accentSoft} />
      <text x="128" y="33" font-family={MONO} font-size="7.5" fill={C.fg}>function n(n,r){'{'}…</text>
      <text x="100" y="86" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.accent}>−62%</text>
    </svg>
  );
}
