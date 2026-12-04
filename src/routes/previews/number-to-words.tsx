import { C, MONO, VIEWBOX } from './kit';

/** A figure and the words for it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="64" y="10" width="72" height="28" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="100" y="29" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.fg}>
        1,250
      </text>
      <path d="M100 44 v10 m-3.5 -3.5 l3.5 3.5 l3.5 -3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <text x="100" y="74" text-anchor="middle" font-size="11" font-weight="600" fill={C.fg}>
        one thousand
      </text>
      <text x="100" y="90" text-anchor="middle" font-size="11" font-weight="600" fill={C.fg}>
        two hundred fifty
      </text>
    </svg>
  );
}
