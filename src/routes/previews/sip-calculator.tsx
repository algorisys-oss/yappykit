import { C, VIEWBOX } from './kit';

/** Equal monthly amounts going in, and the growth riding on top of them. */
export function Preview() {
  const bars = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M16 90 H184" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      {bars.map((i) => {
        const paid = 8 + i * 7;
        const grown = Math.round(i * i * 0.9);
        const x = 24 + i * 20;
        return (
          <>
            <rect x={x} y={90 - paid} width="14" height={paid} fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
            <rect x={x} y={90 - paid - grown} width="14" height={grown} fill={C.accent} />
          </>
        );
      })}
    </svg>
  );
}
