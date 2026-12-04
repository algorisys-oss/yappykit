import { C, MONO, VIEWBOX } from './kit';

/** A phone with half its width marked: 50vw is 195px. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="6" width="50" height="92" rx="8" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="44" y="14" width="42" height="76" rx="2" fill={C.accentSoft} />
      <rect x="44" y="14" width="21" height="76" fill={C.accent} opacity="0.35" />
      <path d="M44 52 H65" stroke={C.accent} stroke-width="2" />
      <path d="M100 38 h10" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <text x="150" y="36" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.accent}>
        50vw
      </text>
      <text x="150" y="62" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        195px
      </text>
    </svg>
  );
}
