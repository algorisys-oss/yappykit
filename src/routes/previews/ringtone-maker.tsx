import { C, VIEWBOX } from './kit';

/** A waveform with a highlighted stretch, cut out and sent to a phone. */
export function Preview() {
  const bars = [10, 18, 26, 14, 30, 22, 34, 16, 28, 20, 12, 24, 32, 18, 10, 22];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="62" y="16" width="44" height="72" rx="4" fill={C.accentSoft} />
      {bars.map((h, i) => (
        <rect x={20 + i * 8} y={52 - h / 2} width="4" height={h} rx="2" fill={i >= 6 && i <= 10 ? C.accent : C.muted} />
      ))}
      <rect x="152" y="18" width="34" height="66" rx="7" fill={C.paper} stroke={C.fg} stroke-width="2.5" />
      <path d="M163 46 q6 -8 12 0 M160 52 q9 -14 18 0" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <circle cx="169" cy="76" r="2.5" fill={C.fg} />
    </svg>
  );
}
