import { C, VIEWBOX } from './kit';

/** Two overlapping circles in theme colours, and their mix where they meet. */
export function Preview() {
  const a = 'var(--zen-color-error)';
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="80" cy="52" r="32" fill={a} />
      <circle cx="120" cy="52" r="32" fill={C.accent} />
      <path d="M100 27 A32 32 0 0 1 100 77 A32 32 0 0 1 100 27 Z" fill={`color-mix(in oklab, ${a}, ${C.accent})`} />
    </svg>
  );
}
