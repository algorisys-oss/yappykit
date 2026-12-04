import { C, VIEWBOX } from './kit';

/** A Wi-Fi signal fan beside a small QR code: scan to join. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g fill="none" stroke={C.accent} stroke-width="6" stroke-linecap="round">
        <path d="M22 50 a44 44 0 0 1 64 0" />
        <path d="M34 62 a27 27 0 0 1 40 0" />
      </g>
      <circle cx="54" cy="76" r="6" fill={C.accent} />
      <g transform="translate(112 18)">
        <rect width="68" height="68" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="8" y="8" width="16" height="16" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="44" y="8" width="16" height="16" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="8" y="44" width="16" height="16" fill="none" stroke={C.fg} stroke-width="3" />
        <rect x="13" y="13" width="6" height="6" fill={C.fg} />
        <rect x="49" y="13" width="6" height="6" fill={C.fg} />
        <rect x="13" y="49" width="6" height="6" fill={C.fg} />
        <rect x="32" y="32" width="6" height="6" fill={C.fg} />
        <rect x="44" y="44" width="6" height="6" fill={C.fg} />
        <rect x="54" y="52" width="6" height="6" fill={C.fg} />
        <rect x="32" y="10" width="6" height="6" fill={C.fg} />
      </g>
    </svg>
  );
}
