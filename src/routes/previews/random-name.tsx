import { C, MONO, VIEWBOX } from './kit';

/** A name tag with a made-up name and username. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="140" height="76" rx="8" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M30 22 a8 8 0 0 1 8 -8 h124 a8 8 0 0 1 8 8 v12 h-140 z" fill={C.accent} />
      <text x="100" y="30" text-anchor="middle" font-size="9" font-weight="700" fill={C.paper} letter-spacing="1.5">
        HELLO
      </text>
      <text x="100" y="60" text-anchor="middle" font-size="16" font-weight="700" fill={C.fg}>
        Amara Okafor
      </text>
      <text x="100" y="78" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>
        quiet_otter42
      </text>
    </svg>
  );
}
