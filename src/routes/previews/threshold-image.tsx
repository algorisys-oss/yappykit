import { C, VIEWBOX } from './kit';

/** A grey, shadowed scan of a signed page, and the same page in clean black and white. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="threshold-image-preview-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color={C.paper} />
          <stop offset="1" stop-color={C.border} />
        </linearGradient>
      </defs>
      <rect x="22" y="10" width="64" height="84" rx="3" fill="url(#threshold-image-preview-g)" stroke={C.border} stroke-width="2" />
      <path d="M30 24 H76 M30 33 H72 M30 42 H76 M30 51 H64" stroke={C.muted} stroke-width="2.5" opacity="0.7" />
      <path d="M32 76 C38 64 42 84 48 72 S58 66 62 76 S72 70 76 72" fill="none" stroke={C.muted} stroke-width="2" />
      <path d="M94 52 H104 M99 47 L104 52 L99 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="10" width="64" height="84" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M122 24 H168 M122 33 H164 M122 42 H168 M122 51 H156" stroke={C.fg} stroke-width="2.5" />
      <path d="M124 76 C130 64 134 84 140 72 S150 66 154 76 S164 70 168 72" fill="none" stroke={C.fg} stroke-width="2" />
    </svg>
  );
}
