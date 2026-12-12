import { C, VIEWBOX } from './kit';

/** A word with two coloured, sliced echoes. */
export function Preview() {
  const t = (dx: number, fill: string) => (
    <text x={100 + dx} y="62" text-anchor="middle" font-family="system-ui, sans-serif" font-size="30" font-weight="800" fill={fill}>
      GLITCH
    </text>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <clipPath id="glitch-top">
          <rect x="0" y="36" width="200" height="12" />
        </clipPath>
        <clipPath id="glitch-low">
          <rect x="0" y="52" width="200" height="8" />
        </clipPath>
      </defs>
      <g clip-path="url(#glitch-top)">{t(4, 'var(--zen-color-error)')}</g>
      <g clip-path="url(#glitch-low)">{t(-4, C.accent)}</g>
      {t(0, C.fg)}
    </svg>
  );
}
