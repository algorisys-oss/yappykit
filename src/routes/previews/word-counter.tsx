import { C, MONO, VIEWBOX } from './kit';

/** A page of text beside its word count, with a goal bar most of the way full. */
export function Preview() {
  const lines = [64, 70, 58, 68, 40];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="14" width="86" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {lines.map((w, i) => (
        <rect x="24" y={26 + i * 12} width={w} height="5" rx="2.5" fill={C.muted} opacity="0.45" />
      ))}
      <text x="150" y="52" fill={C.accent} font-size="26" font-weight="700" font-family={MONO} text-anchor="middle">
        250
      </text>
      <text x="150" y="66" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
        WORDS
      </text>
      <rect x="114" y="76" width="72" height="6" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="1" />
      <rect x="114" y="76" width="58" height="6" rx="3" fill={C.accent} />
    </svg>
  );
}
