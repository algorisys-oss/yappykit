import { C, VIEWBOX } from './kit';

/** A page with the area outside a crop box dimmed and the kept box outlined. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(60 6)">
        <rect width="80" height="92" rx="3" fill={C.paper} stroke={C.border} stroke-width="1.5" />
        {[12, 20, 28, 36, 44, 52, 60, 68, 76].map((y) => (
          <path d={`M8 ${y} H72`} stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.4" />
        ))}
        <path d="M0 0 H80 V92 H0 Z M14 18 V72 H66 V18 Z" fill={C.fg} fill-opacity="0.18" fill-rule="evenodd" />
        <rect x="14" y="18" width="52" height="54" fill="none" stroke={C.accent} stroke-width="2" />
        {[
          [14, 18],
          [66, 18],
          [14, 72],
          [66, 72],
        ].map(([x, y]) => (
          <rect x={x! - 3} y={y! - 3} width="6" height="6" fill={C.accent} />
        ))}
      </g>
    </svg>
  );
}
