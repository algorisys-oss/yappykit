import { C, VIEWBOX } from './kit';

/** A soft organic blob with the outline of the next one behind it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path
        d="M118 14 C142 12 168 28 166 52 C164 78 140 94 112 92 C86 90 70 72 74 50 C78 28 96 16 118 14 Z"
        fill="none"
        stroke={C.border}
        stroke-width="2"
        stroke-dasharray="4 4"
      />
      <path d="M86 18 C110 10 132 30 128 54 C124 80 96 96 70 86 C46 78 36 52 50 34 C58 24 72 22 86 18 Z" fill={C.accent} />
      <circle cx="70" cy="40" r="6" fill={C.accentSoft} opacity="0.7" />
    </svg>
  );
}
