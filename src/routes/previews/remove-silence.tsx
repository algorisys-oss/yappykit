import { C, VIEWBOX } from './kit';

/** A waveform with its flat silent gaps cut out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20.2 35.0 V49.0 M28.6 30.0 V54.0 M37.0 25.0 V59.0 M45.4 32.0 V52.0 M53.8 28.0 V56.0 M62.2 23.0 V61.0 M70.6 41 V43 M79.0 41 V43 M87.4 41 V43 M95.8 41 V43 M104.2 33.0 V51.0 M112.6 29.0 V55.0 M121.0 26.0 V58.0 M129.4 32.0 V52.0 M137.8 41 V43 M146.2 41 V43 M154.6 25.0 V59.0 M163.0 28.0 V56.0 M171.4 34.0 V50.0 M179.8 31.0 V53.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <rect x="66" y="20" width="36" height="44" rx="3" fill="none" stroke={C.fg} stroke-width="1.5" stroke-dasharray="4 3" />
      <path d="M70 82 L98 70 M70 70 L98 82" stroke={C.fg} stroke-width="2" />
      <path d="M113.1 75.2 V80.8 M119.2 73.2 V82.8 M125.4 71.2 V84.8 M131.6 74.0 V82.0 M137.8 72.4 V83.6 M143.9 70.4 V85.6 M150.1 73.6 V82.4 M156.3 74.8 V81.2 M162.4 72.0 V84.0 M168.6 70.8 V85.2 M174.8 74.4 V81.6 M180.9 72.8 V83.2" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
