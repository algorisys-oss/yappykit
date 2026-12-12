import { C, VIEWBOX } from './kit';

/** A film strip pressed into vertical bands of colour. */
export function Preview() {
  const shades = [C.accent, C.accentSoft, C.muted, C.accent, C.fg, C.accentSoft, C.accent, C.muted, C.accentSoft, C.accent, C.fg, C.accentSoft];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="18" width="140" height="68" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      {shades.map((c, i) => (
        <rect x={34 + i * 11} y="22" width={i % 3 === 0 ? 11 : 8} height="60" fill={c} opacity={0.35 + (i % 4) * 0.18} />
      ))}
    </svg>
  );
}
