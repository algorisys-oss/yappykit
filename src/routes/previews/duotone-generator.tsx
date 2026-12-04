import { C, VIEWBOX } from './kit';

/** Two colour swatches feed a gradient, and the photo comes out in shades between them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="duotone-generator-preview-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color={C.fg} />
          <stop offset="1" stop-color={C.accent} />
        </linearGradient>
      </defs>
      <rect x="18" y="22" width="22" height="22" rx="4" fill={C.fg} />
      <rect x="18" y="58" width="22" height="22" rx="4" fill={C.accent} />
      <rect x="50" y="46" width="40" height="10" rx="2" fill="url(#duotone-generator-preview-g)" />
      <path d="M94 51 H104 M99 46 L104 51 L99 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="14" width="72" height="76" rx="5" fill={C.accent} />
      <circle cx="136" cy="38" r="9" fill={C.accentSoft} />
      <path d="M112 88 L138 60 L156 74 L184 52 V85 A5 5 0 0 1 179 90 H117 A5 5 0 0 1 112 85 Z" fill={C.fg} />
    </svg>
  );
}
