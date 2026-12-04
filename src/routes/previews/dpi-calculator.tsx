import { C, MONO, VIEWBOX } from './kit';

/** A picture's pixels on the left, the same picture as a print on the right, with its dpi. */
export function Preview() {
  const dots = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) dots.push(<rect x={14 + x * 8} y={22 + y * 8} width="7" height="7" fill={(x + y) % 3 === 0 ? C.accent : C.accentSoft} />);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {dots}
      <path d="M86 46 h16 M96 40 l6 6 -6 6" stroke={C.border} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="112" y="10" width="64" height="80" rx="2" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="118" y="16" width="52" height="40" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="144" y="76" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        300 dpi
      </text>
    </svg>
  );
}
