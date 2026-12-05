import { C, VIEWBOX } from './kit';

/** A waveform with an arrow running backwards over it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20.2 49.6 V66.4 M28.6 44.3 V71.7 M37.0 39.5 V76.5 M45.4 47.6 V68.4 M53.8 44.3 V71.7 M62.2 40.4 V75.6 M70.6 48.4 V67.6 M79.0 51.5 V64.5 M87.4 46.5 V69.5 M95.8 45.2 V70.8 M104.2 52.1 V63.9 M112.6 50.2 V65.8 M121.0 49.3 V66.7 M129.4 53.1 V62.9 M137.8 55.4 V60.6 M146.2 53.4 V62.6 M154.6 52.4 V63.6 M163.0 54.2 V61.8 M171.4 56.3 V59.7 M179.8 56.2 V59.8" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M170 24 H30 M38 17 L30 24 L38 31" stroke={C.fg} stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
