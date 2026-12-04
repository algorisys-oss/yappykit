import { C, VIEWBOX } from './kit';

/** Two soft shapes on a surface of their own colour: one raised, one pressed in. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <filter id="neu-soft-preview" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect x="0" y="0" width="200" height="104" fill={C.paper} />
      <rect x="40" y="30" width="48" height="48" rx="12" fill={C.muted} opacity="0.35" filter="url(#neu-soft-preview)" transform="translate(5 5)" />
      <rect x="40" y="30" width="48" height="48" rx="12" fill={C.paper} opacity="1" filter="url(#neu-soft-preview)" transform="translate(-5 -5)" />
      <rect x="40" y="30" width="48" height="48" rx="12" fill={C.paper} />
      <rect x="112" y="30" width="48" height="48" rx="12" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <path d="M114 76 V42 A10 10 0 0 1 124 32 H158" fill="none" stroke={C.muted} stroke-width="3" opacity="0.35" filter="url(#neu-soft-preview)" />
    </svg>
  );
}
