import { C, VIEWBOX } from './kit';

/** "Aa" five times, each 1.25 times the one before. */
export function Preview() {
  const sizes = [10, 12.5, 15.6, 19.5, 24.4, 30.5];
  let x = 12;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M8 78 H192" stroke={C.border} stroke-width="1.5" />
      {sizes.map((s, i) => {
        const at = x;
        x += s * 1.15 + 6;
        return (
          <text x={String(at)} y="76" font-family="Georgia, serif" font-size={String(s)} font-weight="700" fill={i === 2 ? C.accent : C.fg}>
            Aa
          </text>
        );
      })}
      <path d="M12 88 H188" stroke={C.accent} stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round" />
    </svg>
  );
}
