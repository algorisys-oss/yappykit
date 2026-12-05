import { C, VIEWBOX } from './kit';

/** A swatch of grain, drawn as a fixed scatter of dots so the card is the same every time. */
export function Preview() {
  // A small linear congruential sequence: deterministic, so the card never changes between renders.
  const dots: { x: number; y: number; r: number }[] = [];
  let s = 7;
  const next = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 220; i++) dots.push({ x: 14 + next() * 172, y: 14 + next() * 76, r: 0.6 + next() * 1.1 });
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="12" width="176" height="80" rx="8" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      {dots.map((d, i) => (
        <circle cx={d.x} cy={d.y} r={d.r} fill={i % 3 === 0 ? C.fg : C.muted} opacity="0.6" />
      ))}
    </svg>
  );
}
