import { C, VIEWBOX } from './kit';

/** Two toggle switches, one on and one off. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="62" y="20" width="76" height="30" rx="15" fill="var(--zen-color-success)" />
      <circle cx="123" cy="35" r="11" fill={C.paper} />
      <rect x="62" y="60" width="76" height="30" rx="15" fill={C.muted} />
      <circle cx="77" cy="75" r="11" fill={C.paper} />
    </svg>
  );
}
