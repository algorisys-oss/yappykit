import { C, VIEWBOX } from './kit';

/** Soft letters and lines on the left, the same edges crisp on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <filter id="sharpen-image-preview-f" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <rect x="14" y="16" width="76" height="72" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g filter="url(#sharpen-image-preview-f)">
        <path d="M30 70 L44 32 L58 70 M35 57 H53" fill="none" stroke={C.fg} stroke-width="4" />
        <rect x="64" y="34" width="16" height="36" fill={C.accent} />
      </g>
      <path d="M96 52 H106 M101 47 L106 52 L101 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="16" width="76" height="72" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M128 70 L142 32 L156 70 M133 57 H151" fill="none" stroke={C.fg} stroke-width="4" stroke-linejoin="miter" />
      <rect x="162" y="34" width="16" height="36" fill={C.accent} stroke={C.fg} stroke-width="1.5" />
    </svg>
  );
}
