import { C, VIEWBOX } from './kit';

/** A frosted pane over two shapes: where it overlaps them they show through, softened. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <filter id="glass-blur-preview" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id="glass-pane-preview">
          <rect x="58" y="22" width="92" height="60" rx="10" />
        </clipPath>
      </defs>
      <circle cx="68" cy="34" r="26" fill={C.accent} />
      <circle cx="140" cy="76" r="22" fill={C.muted} opacity="0.6" />
      <g clip-path="url(#glass-pane-preview)" filter="url(#glass-blur-preview)">
        <circle cx="68" cy="34" r="26" fill={C.accent} />
        <circle cx="140" cy="76" r="22" fill={C.muted} opacity="0.6" />
      </g>
      <rect x="58" y="22" width="92" height="60" rx="10" fill={C.paper} opacity="0.55" stroke={C.paper} stroke-width="1.5" />
      <rect x="70" y="40" width="40" height="6" rx="3" fill={C.fg} />
      <rect x="70" y="52" width="60" height="4" rx="2" fill={C.fg} opacity="0.6" />
    </svg>
  );
}
