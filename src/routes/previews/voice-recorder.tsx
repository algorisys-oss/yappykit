import { C, VIEWBOX, MONO } from './kit';

/** A microphone beside a level meter and a running time. */
export function Preview() {
  const bars = [10, 22, 34, 18, 40, 28, 14, 30, 20, 8];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="38" y="14" width="28" height="46" rx="14" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M30 46a22 22 0 0 0 44 0M52 68v14M40 88h24" fill="none" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      {bars.map((h, i) => (
        <rect x={96 + i * 9} y={52 - h / 2} width="5" height={h} rx="2" fill={i < 7 ? C.accent : C.border} />
      ))}
      <circle cx="102" cy="84" r="5" fill={C.accent} />
      <text x="114" y="89" font-family={MONO} font-size="14" font-weight="700" fill={C.fg}>
        0:42
      </text>
    </svg>
  );
}
