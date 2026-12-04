import { C, VIEWBOX } from './kit';

/** A heading bar over two paragraphs of placeholder lines. */
export function Preview() {
  const lines = [
    [14, 172],
    [14, 160],
    [14, 120],
    [14, 168],
    [14, 140],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="12" width="90" height="10" rx="3" fill={C.accent} />
      {lines.map(([x, w], i) => (
        <rect x={x} y={32 + i * 12 + (i >= 3 ? 8 : 0)} width={w} height="6" rx="3" fill={i === 2 ? C.muted : C.border} />
      ))}
    </svg>
  );
}
