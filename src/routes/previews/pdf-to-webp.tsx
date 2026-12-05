import { C, VIEWBOX, MONO } from './kit';

/** A PDF page turned into a stack of WebP pictures. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="22" width="46" height="60" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g fill={C.accentSoft}>
        <rect x="30" y="32" width="30" height="5" rx="2.5" />
        <rect x="30" y="43" width="22" height="5" rx="2.5" />
        <rect x="30" y="54" width="30" height="5" rx="2.5" />
      </g>
      <path d="M78 52h22" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M96 46l8 6-8 6" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      {[0, 1].map((i) => (
        <g transform={`translate(${116 + i * 26} ${20 + i * 12})`}>
          <rect width="46" height="52" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
          <circle cx="14" cy="14" r="5" fill={C.accent} />
          <path d="M5 34L18 20l8 8 8-10 7 16z" fill={C.accent} opacity="0.45" />
          <text x="23" y="47" fill={C.fg} font-family={MONO} font-size="8" font-weight="700" text-anchor="middle">WEBP</text>
        </g>
      ))}
    </svg>
  );
}
