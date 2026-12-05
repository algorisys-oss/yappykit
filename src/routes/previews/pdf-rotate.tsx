import { C, VIEWBOX } from './kit';

/** A sideways page turned upright, the lines of text still lines of text. */
export function Preview() {
  const lines = (on: boolean) => (
    <g fill={on ? C.accent : C.accentSoft}>
      <rect x="8" y="10" width="28" height="4" rx="2" />
      <rect x="8" y="19" width="22" height="4" rx="2" />
      <rect x="8" y="28" width="26" height="4" rx="2" />
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(70 26) rotate(90)">
        <rect width="44" height="58" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
        {lines(false)}
      </g>
      <path d="M92 18 A20 20 0 0 1 120 30" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M113 28 L121 31 L122 22" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <g transform="translate(134 24)">
        <rect width="44" height="58" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
        {lines(true)}
      </g>
    </svg>
  );
}
