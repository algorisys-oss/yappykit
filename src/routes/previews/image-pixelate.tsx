import { C, VIEWBOX } from './kit';

/** A round shape, and the same shape as square blocks. */
const BLOCKS = [
  [3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2],
  [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [5, 4], [3, 5], [4, 5],
];

export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="52" cy="51" r="22" fill={C.accent} />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.fg} stroke-width="2" />
      {BLOCKS.map(([x, y]) => (
        <rect x={124 + x! * 7} y={30 + y! * 7} width="7" height="7" fill={(x! + y!) % 3 ? C.accent : C.accentSoft} />
      ))}
    </svg>
  );
}
