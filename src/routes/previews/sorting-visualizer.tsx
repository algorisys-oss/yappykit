import { C, VIEWBOX } from './kit';

/** Bars partly sorted, two being compared. */
export function Preview() {
  const heights = [18, 26, 34, 40, 70, 48, 62, 30, 78, 54];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {heights.map((h, i) => (
        <rect x={30 + i * 14.5} y={90 - h} width="11" height={h} rx="1.5" fill={i < 4 ? 'var(--zen-color-success)' : i === 4 || i === 5 ? C.accent : C.muted} />
      ))}
      <path d="M30 92 h145" stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
