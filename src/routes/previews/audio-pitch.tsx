import { C, VIEWBOX } from './kit';

/** Notes on a staff stepping up, over a waveform of the same length. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M18 26 H182 M18 36 H182 M18 46 H182" stroke={C.border} stroke-width="1.5" />
      <ellipse cx="50" cy="46" rx="6" ry="4.5" fill={C.accent} />
      <ellipse cx="90" cy="41" rx="6" ry="4.5" fill={C.accent} />
      <ellipse cx="130" cy="36" rx="6" ry="4.5" fill={C.accent} />
      <ellipse cx="170" cy="26" rx="6" ry="4.5" fill={C.accent} />
      <path d="M20.2 69.8 V78.2 M28.6 66.8 V81.2 M37.0 63.8 V84.2 M45.4 68.0 V80.0 M53.8 65.6 V82.4 M62.2 62.6 V85.4 M70.6 67.4 V80.6 M79.0 69.2 V78.8 M87.4 65.0 V83.0 M95.8 63.2 V84.8 M104.2 68.6 V79.4 M112.6 66.2 V81.8 M121.0 64.4 V83.6 M129.4 68.0 V80.0 M137.8 70.4 V77.6 M146.2 66.8 V81.2 M154.6 63.8 V84.2 M163.0 65.6 V82.4 M171.4 69.2 V78.8 M179.8 67.4 V80.6" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
