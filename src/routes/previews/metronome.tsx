import { C, MONO, VIEWBOX } from './kit';

/** Four beats of a bar, the first accented, at a tempo. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <circle cx={46 + i * 36} cy="38" r={i === 0 ? 12 : 9} fill={i === 0 ? C.accent : C.paper} stroke={i === 0 ? C.accent : C.border} stroke-width="2" />
      ))}
      <text x="100" y="86" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        120 BPM
      </text>
    </svg>
  );
}
