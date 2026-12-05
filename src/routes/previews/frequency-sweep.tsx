import { C, MONO, VIEWBOX } from './kit';

/** A sine whose cycles bunch up from left to right: low to high. */
export function Preview() {
  let phase = 0;
  const pts = Array.from({ length: 300 }, (_, i) => {
    phase += 0.05 * 1.013 ** i;
    return `${i ? 'L' : 'M'}${14 + i * 0.575} ${44 - Math.sin(phase) * 22}`;
  }).join(' ');
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d={pts} fill="none" stroke={C.accent} stroke-width="1.6" />
      <text x="14" y="90" font-family={MONO} font-size="10" fill={C.muted}>
        20 Hz
      </text>
      <text x="186" y="90" text-anchor="end" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        20 kHz
      </text>
      <path d="M52 87 L148 87" stroke={C.border} stroke-width="1.5" />
      <path d="M142 83 L148 87 L142 91" fill="none" stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
