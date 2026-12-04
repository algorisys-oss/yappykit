import { C, VIEWBOX } from './kit';

/** One colour in the middle, its tints and shades in a row, and three harmony dots on a wheel. */
export function Preview() {
  const row = [0.2, 0.4, 0.7, 1, 0.7, 0.4, 0.2];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {row.map((o, i) => (
        <rect x={12 + i * 18} y="30" width="16" height="44" rx="3" fill={i < 3 ? C.accentSoft : i === 3 ? C.accent : C.fg} opacity={i === 3 ? 1 : o + 0.2} />
      ))}
      <circle cx="162" cy="52" r="26" fill="none" stroke={C.border} stroke-width="2" />
      <circle cx="162" cy="26" r="6" fill={C.accent} />
      <circle cx="184.5" cy="65" r="6" fill={C.fg} />
      <circle cx="139.5" cy="65" r="6" fill={C.muted} />
    </svg>
  );
}
