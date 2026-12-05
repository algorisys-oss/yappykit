import { C, VIEWBOX } from './kit';

/** A waveform rising from silence and falling back to it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20.2 51 V53 M28.6 47.2 V56.8 M37.0 40.7 V63.3 M45.4 42.7 V61.3 M53.8 35.2 V68.8 M62.2 24.1 V79.9 M70.6 34.4 V69.6 M79.0 39.2 V64.8 M87.4 28.0 V76.0 M95.8 23.2 V80.8 M104.2 37.6 V66.4 M112.6 31.2 V72.8 M121.0 26.4 V77.6 M129.4 36.0 V68.0 M137.8 43.2 V60.8 M146.2 37.6 V66.4 M154.6 36.1 V67.9 M163.0 42.7 V61.3 M171.4 48.8 V55.2 M179.8 50.5 V53.5" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M16 84 L60 22 L140 22 L184 84" stroke={C.fg} stroke-width="1.5" fill="none" stroke-dasharray="4 3" />
    </svg>
  );
}
