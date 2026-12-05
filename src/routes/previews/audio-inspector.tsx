import { C, MONO, VIEWBOX } from './kit';

/** A short waveform above three measured readings. */
export function Preview() {
  const rows = [
    ['Peak', '-6.0 dBFS'],
    ['RMS', '-12.0 dBFS'],
    ['Rate', '48 kHz'],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path
        d="M14 30 L22 18 L30 42 L38 12 L46 48 L54 20 L62 40 L70 26 L78 34 L86 30"
        fill="none"
        stroke={C.accent}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <line x1="14" y1="30" x2="86" y2="30" stroke={C.border} stroke-width="1" />
      {rows.map(([k, v], i) => (
        <g>
          <text x="100" y={22 + i * 22} font-family={MONO} font-size="9" fill={C.muted}>
            {k}
          </text>
          <text x="186" y={22 + i * 22} text-anchor="end" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
            {v}
          </text>
        </g>
      ))}
      <rect x="14" y="70" width="172" height="20" rx="3" fill={C.accentSoft} stroke={C.border} />
      <text x="100" y="84" text-anchor="middle" font-family={MONO} font-size="9" fill={C.fg}>
        No clipping · no silence
      </text>
    </svg>
  );
}
