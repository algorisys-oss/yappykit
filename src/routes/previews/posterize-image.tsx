import { C, VIEWBOX } from './kit';

/** A smooth gradient on the left, the same range in a few flat bands on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="posterize-image-preview-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={C.paper} />
          <stop offset="1" stop-color={C.accent} />
        </linearGradient>
      </defs>
      <rect x="14" y="16" width="76" height="72" rx="5" fill="url(#posterize-image-preview-g)" stroke={C.border} stroke-width="2" />
      <path d="M96 52 H106 M101 47 L106 52 L101 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="16" width="76" height="24" fill={C.paper} />
      <rect x="112" y="40" width="76" height="24" fill={C.accentSoft} />
      <rect x="112" y="64" width="76" height="24" fill={C.accent} />
      <rect x="112" y="16" width="76" height="72" rx="5" fill="none" stroke={C.border} stroke-width="2" />
    </svg>
  );
}
