import { C, MONO, VIEWBOX } from './kit';

const ROWS = [
  { ext: '.mp4', w: 104 },
  { ext: '.jpg', w: 58 },
  { ext: '.pdf', w: 26 },
  { ext: '.txt', w: 8 },
];

/** A folder broken down by file type, biggest share first. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M10 22 v-8 a3 3 0 0 1 3 -3 h14 l5 5 h16 a3 3 0 0 1 3 3 v3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-linejoin="round" />
      <rect x="10" y="22" width="41" height="26" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      {ROWS.map((r, i) => (
        <>
          <text x="62" y={24 + i * 21} font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
            {r.ext}
          </text>
          <rect x="86" y={17 + i * 21} width="106" height="9" rx="3" fill={C.paper} stroke={C.border} stroke-width="1" />
          <rect x="87" y={18 + i * 21} width={r.w} height="7" rx="2.5" fill={i === 0 ? C.accent : C.muted} />
        </>
      ))}
    </svg>
  );
}
