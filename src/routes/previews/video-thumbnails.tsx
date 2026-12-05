import { C, VIEWBOX } from './kit';

/** A three by three contact sheet of frames, one picked out. */
export function Preview() {
  const cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ x: 48 + c * 36, y: 12 + r * 27 })));
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="42" y="6" width="116" height="92" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      {cells.map((p, i) => (
        <rect x={p.x} y={p.y} width="32" height="23" rx="2" fill={i === 4 ? C.accent : C.accentSoft} />
      ))}
    </svg>
  );
}
