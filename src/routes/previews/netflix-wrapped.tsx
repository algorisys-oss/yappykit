import { C, VIEWBOX } from './kit';

/** A screen with a play button and a bar chart of evenings. */
export function Preview() {
  const bars = [10, 14, 8, 18, 30, 38, 26];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="20" width="84" height="56" rx="5" fill={C.fg} />
      <path d="M52 36 L72 48 L52 60 Z" fill={C.accent} />
      <rect x="50" y="80" width="20" height="4" rx="2" fill={C.muted} />
      {bars.map((h, i) => <rect x={118 + i * 10} y={84 - h * 1.6} width="7" height={h * 1.6} rx="1.5" fill={C.accent} opacity={0.4 + i * 0.08} />)}
    </svg>
  );
}
