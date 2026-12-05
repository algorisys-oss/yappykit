import { C, MONO, VIEWBOX } from './kit';

/** A large letter with its glyph grid and a line of facts about the font. */
export function Preview() {
  const cells = ['A', 'B', 'C', 'a', 'b', 'c', '1', '2', '&'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="72" height="84" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="46" y="70" text-anchor="middle" font-family="Georgia, serif" font-size="58" fill={C.accent}>
        Ag
      </text>
      <path d="M14 70 L78 70" stroke={C.border} stroke-dasharray="3 3" />
      {cells.map((ch, i) => (
        <>
          <rect x={92 + (i % 3) * 24} y={10 + Math.floor(i / 3) * 24} width="22" height="22" rx="2" fill={C.paper} stroke={C.border} />
          <text x={103 + (i % 3) * 24} y={26 + Math.floor(i / 3) * 24} text-anchor="middle" font-family="Georgia, serif" font-size="13" fill={C.fg}>
            {ch}
          </text>
        </>
      ))}
      <text x="92" y="94" font-family={MONO} font-size="8" fill={C.muted}>
        612 glyphs
      </text>
    </svg>
  );
}
