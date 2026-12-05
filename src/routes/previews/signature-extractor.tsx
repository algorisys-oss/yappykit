import { C, VIEWBOX } from './kit';

/** A signature on a shaded sheet of paper, lifted off as ink alone. */
export function Preview() {
  const stroke = 'M0 20 C8 0 14 0 12 18 C10 30 20 6 26 12 C30 16 28 24 34 18 C40 12 44 14 46 20 C50 26 56 10 64 14';
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="18" width="80" height="70" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M50 18 H90 V88 H50 Z" fill={C.border} opacity="0.5" />
      <path d="M18 70 H82" stroke={C.muted} stroke-width="1" />
      <path d={stroke} transform="translate(18 44)" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <path d="M96 52 H110" stroke={C.muted} stroke-width="2" />
      <path d="M104 46 L110 52 L104 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="118" y="34" width="76" height="40" rx="3" fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="4 3" />
      <path d={stroke} transform="translate(124 40)" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
