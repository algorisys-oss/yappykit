import { C, VIEWBOX } from './kit';

/** One picture, sharp on the left and blurred on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <filter id="blur-image-preview-f" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <clipPath id="blur-image-preview-c">
          <rect x="100" y="14" width="76" height="76" rx="5" />
        </clipPath>
      </defs>
      <rect x="24" y="14" width="152" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="60" cy="40" r="10" fill={C.accent} />
      <path d="M26 88 L58 56 L80 74 L100 60 V88 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <g clip-path="url(#blur-image-preview-c)">
        <g filter="url(#blur-image-preview-f)">
          <circle cx="140" cy="40" r="10" fill={C.accent} />
          <path d="M100 88 V60 L120 74 L142 56 L176 82 V88 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
        </g>
      </g>
      <path d="M100 12 V92" stroke={C.fg} stroke-width="2" stroke-dasharray="4 3" />
    </svg>
  );
}
