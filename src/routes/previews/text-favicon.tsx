import { C, VIEWBOX } from './kit';

/** A letter on three icon shapes: square, rounded and circle. */
export function Preview() {
  const letter = (x: number, y: number) => (
    <text x={x} y={y} font-family="system-ui, sans-serif" font-weight="700" font-size="32" fill={C.paper} text-anchor="middle">
      A
    </text>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="26" width="52" height="52" fill={C.fg} />
      {letter(40, 63)}
      <rect x="76" y="26" width="52" height="52" rx="12" fill={C.accent} />
      {letter(102, 63)}
      <circle cx="164" cy="52" r="26" fill={C.muted} />
      {letter(164, 63)}
    </svg>
  );
}
