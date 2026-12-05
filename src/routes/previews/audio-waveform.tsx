import { C, VIEWBOX } from './kit';

/** Two channel lanes of waveform, with a zoomed slice picked out. */
export function Preview() {
  const bars = (y: number, seed: number) =>
    Array.from({ length: 44 }, (_, i) => {
      const a = 4 + Math.abs(Math.sin(i * 0.7 + seed) * 12) * (i > 18 && i < 26 ? 0.15 : 1);
      return <rect x={12 + i * 4} y={y - a} width="2.4" height={a * 2} rx="1" fill={C.accent} />;
    });
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="6" y="6" width="188" height="92" rx="4" fill={C.paper} stroke={C.border} />
      {bars(30, 0)}
      {bars(72, 1.3)}
      <line x1="10" y1="51" x2="190" y2="51" stroke={C.border} />
      <rect x="120" y="10" width="36" height="84" fill={C.accentSoft} opacity="0.6" stroke={C.accent} stroke-dasharray="3 2" />
    </svg>
  );
}
