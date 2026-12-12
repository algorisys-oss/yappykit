import { C, VIEWBOX } from './kit';

/** Triangles pointing in four directions. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <polygon points="100,10 128,52 72,52" fill={C.accent} />
      <polygon points="72,60 128,60 100,96" fill={C.muted} />
      <polygon points="30,52 62,34 62,70" fill={C.muted} />
      <polygon points="170,52 138,34 138,70" fill={C.muted} />
    </svg>
  );
}
