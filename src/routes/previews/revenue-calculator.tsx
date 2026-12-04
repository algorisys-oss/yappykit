import { C, VIEWBOX } from './kit';

/** Monthly revenue bars growing at a steady rate. */
export function Preview() {
  const bars = [20, 23, 26, 30, 34, 39, 45, 52, 60];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M22 88 H178" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      {bars.map((h, i) => (
        <rect x={28 + i * 17} y={86 - h} width="11" height={h} rx="2" fill={i === 0 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
      ))}
      <path d="M33 60 Q110 48 172 18" stroke={C.fg} stroke-width="1.5" fill="none" stroke-dasharray="3 3" opacity="0.6" />
    </svg>
  );
}
