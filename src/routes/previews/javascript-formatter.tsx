import { C, VIEWBOX, MONO } from './kit';

/** A cramped line of code opened out into tidy indented lines. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="16" width="74" height="14" rx="3" fill={C.accentSoft} />
      <text x="18" y="26" font-family={MONO} font-size="7" fill={C.fg}>{'if(a){b();c()}'}</text>
      <path d="M94 23 h14 m-5 -5 l5 5 l-5 5" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <text font-family={MONO} font-size="10" fill={C.fg}>
        <tspan x="116" y="26">if (a) {'{'}</tspan>
        <tspan x="128" y="42">b();</tspan>
        <tspan x="128" y="58">c();</tspan>
        <tspan x="116" y="74">{'}'}</tspan>
      </text>
      <path d="M120 32 v34" stroke={C.border} stroke-width="1" stroke-dasharray="2 2" />
    </svg>
  );
}
