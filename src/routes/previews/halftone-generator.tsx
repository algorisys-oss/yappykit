import { C, VIEWBOX } from './kit';

const DOTS = Array.from({ length: 8 * 6 }, (_, i) => {
  const col = i % 8;
  const row = Math.floor(i / 8);
  return { x: 116 + col * 9 + (row % 2) * 4.5, y: 26 + row * 10, r: 0.8 + col * 0.5 };
});

/** A smooth gradient, and the same gradient as dots that grow with the darkness. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="halftone-generator-preview-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color={C.paper} />
          <stop offset="1" stop-color={C.fg} />
        </linearGradient>
        <clipPath id="halftone-generator-preview-c">
          <rect x="114" y="20" width="76" height="62" rx="4" />
        </clipPath>
      </defs>
      <rect x="14" y="20" width="76" height="62" rx="4" fill="url(#halftone-generator-preview-g)" stroke={C.border} stroke-width="2" />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="20" width="76" height="62" rx="4" fill={C.paper} />
      <g clip-path="url(#halftone-generator-preview-c)">
        {DOTS.map((d) => (
          <circle cx={d.x} cy={d.y} r={d.r} fill={C.fg} />
        ))}
      </g>
      <rect x="114" y="20" width="76" height="62" rx="4" fill="none" stroke={C.fg} stroke-width="2" />
    </svg>
  );
}
