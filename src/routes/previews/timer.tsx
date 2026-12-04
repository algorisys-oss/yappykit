import { C, MONO, VIEWBOX } from './kit';

/** A kitchen timer dial with the time left, and a bell beside it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(74 54)">
        <circle r="40" fill={C.paper} stroke={C.border} stroke-width="2" />
        <path d="M0 -32 A32 32 0 1 1 -22.6 -22.6" fill="none" stroke={C.accentSoft} stroke-width="7" />
        <path d="M-22.6 -22.6 A32 32 0 0 1 0 -32" fill="none" stroke={C.accent} stroke-width="7" stroke-linecap="round" />
        <text x="0" y="6" text-anchor="middle" font-family={MONO} font-size="15" font-weight="700" fill={C.fg}>
          5:00
        </text>
      </g>
      <g transform="translate(150 36)">
        <path d="M0 30 C2 26 4 22 4 12 C4 4 10 0 16 0 C22 0 28 4 28 12 C28 22 30 26 32 30 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-linejoin="round" />
        <circle cx="16" cy="35" r="4" fill={C.accent} />
        <path d="M-6 6 Q-10 14 -6 22 M38 6 Q42 14 38 22" fill="none" stroke={C.accent} stroke-width="1.5" stroke-linecap="round" />
      </g>
    </svg>
  );
}
