import { C, VIEWBOX } from './kit';

/** A small table turning into a bar chart. */
export function Preview() {
  const bars = [52, 38, 30, 18];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="56" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[0, 1, 2, 3].map((i) => (
        <g>
          <rect x="18" y={26 + i * 16} width="18" height="5" rx="2.5" fill={C.muted} opacity="0.6" />
          <rect x="42" y={26 + i * 16} width="16" height="5" rx="2.5" fill={C.fg} opacity="0.7" />
        </g>
      ))}
      <path d="M74 52h14m-5-5 5 5-5 5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="96" y="14" width="94" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M110 24v58" stroke={C.border} stroke-width="1.5" />
      {bars.map((w, i) => (
        <rect x="110" y={27 + i * 15} width={w} height="10" rx="3" fill={C.accent} opacity={1 - i * 0.12} />
      ))}
    </svg>
  );
}
