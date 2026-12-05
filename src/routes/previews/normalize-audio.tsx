import { C, VIEWBOX } from './kit';

/** Uneven waveform sections brought to one level line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20.2 44.2 V59.8 M28.6 43.7 V60.3 M37.0 43.3 V60.7 M45.4 43.9 V60.1 M53.8 43.5 V60.5 M62.2 43.1 V60.9 M70.6 43.8 V60.2 M79.0 28.2 V75.8 M87.4 26.3 V77.7 M95.8 25.5 V78.5 M104.2 28.0 V76.0 M112.6 26.9 V77.1 M121.0 26.1 V77.9 M129.4 27.7 V76.3 M137.8 39.1 V64.9 M146.2 38.2 V65.8 M154.6 37.4 V66.6 M163.0 37.9 V66.1 M171.4 38.8 V65.2 M179.8 38.3 V65.7" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M14 30 H186 M14 74 H186" stroke={C.fg} stroke-width="1.5" stroke-dasharray="5 4" />
    </svg>
  );
}
