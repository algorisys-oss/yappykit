import { C, VIEWBOX } from './kit';

/** Six columns with gutters, over a faint 8px grid. */
export function Preview() {
  const cols = Array.from({ length: 6 }, (_, i) => 20 + i * 28);
  const lines = Array.from({ length: 23 }, (_, i) => 12 + i * 8);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {lines.map((x) => (
        <path d={`M${x} 8 V96`} stroke={C.border} stroke-width="0.75" />
      ))}
      {cols.map((x) => (
        <rect x={x} y="16" width="20" height="72" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      ))}
    </svg>
  );
}
