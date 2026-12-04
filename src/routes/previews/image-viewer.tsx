import { C, VIEWBOX, MONO } from './kit';

/** A picture on a checkerboard under a magnifier, with the colour of the pixel beneath it read out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <pattern id="image-viewer-checks" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={C.paper} />
          <rect width="6" height="6" fill={C.border} />
          <rect x="6" y="6" width="6" height="6" fill={C.border} />
        </pattern>
      </defs>
      <rect x="14" y="14" width="110" height="76" rx="5" fill="url(#image-viewer-checks)" stroke={C.fg} stroke-width="2" />
      <path d="M28 80l26-30 18 18 12-10 26 22z" fill={C.accentSoft} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <circle cx="92" cy="40" r="16" fill={C.paper} fill-opacity="0.6" stroke={C.accent} stroke-width="3" />
      <rect x="86" y="34" width="12" height="12" fill={C.accent} />
      <line x1="104" y1="52" x2="116" y2="64" stroke={C.accent} stroke-width="4" stroke-linecap="round" />
      <rect x="134" y="38" width="12" height="12" rx="2" fill={C.accent} stroke={C.fg} stroke-width="1.5" />
      <text x="150" y="48" font-family={MONO} font-size="9" fill={C.fg}>
        #3b5bdb
      </text>
      <rect x="134" y="58" width="52" height="6" rx="2" fill={C.muted} />
    </svg>
  );
}
