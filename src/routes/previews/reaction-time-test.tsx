import { C, VIEWBOX, MONO } from './kit';

/** A panel that has just turned green, with a time in milliseconds. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="18" width="70" height="68" rx="6" fill="var(--zen-color-error)" opacity="0.85" />
      <path d="M100 52 h12 m-5 -5 l5 5 l-5 5" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="120" y="18" width="70" height="68" rx="6" fill="var(--zen-color-success)" />
      <text x="155" y="57" text-anchor="middle" font-family={MONO} font-size="15" font-weight="700" fill="var(--zen-color-success-fg)">
        231 ms
      </text>
    </svg>
  );
}
