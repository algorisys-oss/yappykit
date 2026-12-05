import { C, MONO, VIEWBOX } from './kit';

/** One clean sine wave with its frequency and note. */
export function Preview() {
  const d = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${14 + i * 2.15} ${44 - Math.sin(i * 0.39) * 22}`).join(' ');
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <line x1="14" y1="44" x2="186" y2="44" stroke={C.border} />
      <path d={d} fill="none" stroke={C.accent} stroke-width="2.5" />
      <text x="100" y="92" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        440 Hz · A4
      </text>
    </svg>
  );
}
