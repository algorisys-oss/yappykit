import { C, VIEWBOX, MONO } from './kit';

/** A portrait page with its measurements, and one landscape page that differs. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="50" height="70" rx="2" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M30 92h50M30 88v8M80 88v8" stroke={C.accent} stroke-width="2" />
      <path d="M20 14v70M16 14h8M16 84h8" stroke={C.accent} stroke-width="2" />
      <text x="55" y="53" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>A4</text>
      <rect x="110" y="30" width="70" height="50" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-dasharray="5 3" />
      <text x="145" y="59" text-anchor="middle" font-family={MONO} font-size="10" fill={C.fg}>Letter</text>
    </svg>
  );
}
