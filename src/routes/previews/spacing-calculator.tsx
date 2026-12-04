import { C, MONO, VIEWBOX } from './kit';

/** A spacing scale as bars, each a step longer than the last. */
export function Preview() {
  const values = [4, 8, 12, 16, 24, 40, 64];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {values.map((v, i) => (
        <>
          <text x="40" y={17 + i * 12} text-anchor="end" font-family={MONO} font-size="8" fill={C.muted}>
            {v}
          </text>
          <rect x="46" y={10 + i * 12} width={v * 2.2} height="8" rx="2" fill={i === values.length - 1 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
        </>
      ))}
    </svg>
  );
}
