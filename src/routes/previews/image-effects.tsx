import type { JSX } from 'solid-js';
import { C, VIEWBOX } from './kit';

const PHOTO = 'M0 36 L14 22 L24 30 L36 18 V36 Z';

/** One picture in six looks: original, grey, tinted, outlines, dots and blocks. */
export function Preview() {
  const tile = (x: number, y: number, body: JSX.Element) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="36" height="36" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      {body}
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {tile(38, 12, <><circle cx="11" cy="11" r="5" fill={C.accent} /><path d={PHOTO} fill={C.accentSoft} /></>)}
      {tile(82, 12, <><circle cx="11" cy="11" r="5" fill={C.muted} /><path d={PHOTO} fill={C.border} /></>)}
      {tile(126, 12, <><rect x="1" y="1" width="34" height="34" rx="2" fill={C.accentSoft} /><circle cx="11" cy="11" r="5" fill={C.accent} /><path d={PHOTO} fill={C.accent} /></>)}
      {tile(38, 56, <><circle cx="11" cy="11" r="5" fill="none" stroke={C.fg} /><path d="M0 36 L14 22 L24 30 L36 18" fill="none" stroke={C.fg} /></>)}
      {tile(82, 56, <>{[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => <circle cx={5 + i * 9} cy={5 + j * 9} r={0.8 + j * 0.9} fill={C.fg} />))}</>)}
      {tile(126, 56, <>{[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => <rect x={i * 9} y={j * 9} width="9" height="9" fill={(i + j) % 2 ? C.accent : C.accentSoft} />))}</>)}
    </svg>
  );
}
