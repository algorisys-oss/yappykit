import { C, VIEWBOX } from './kit';

/** A waveform squeezed shorter while its pitch line stays level. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M19.4 42.2 V61.8 M26.3 35.2 V68.8 M33.1 28.2 V75.8 M40.0 38.0 V66.0 M46.9 32.4 V71.6 M53.7 25.4 V78.6 M60.6 36.6 V67.4 M67.4 40.8 V63.2 M74.3 31.0 V73.0 M81.1 26.8 V77.2 M88.0 39.4 V64.6 M94.9 33.8 V70.2 M101.7 29.6 V74.4 M108.6 38.0 V66.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M120 52 H136 M130 46 L136 52 L130 58" stroke={C.fg} stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M144 22 H184" stroke={C.fg} stroke-width="2" stroke-dasharray="4 3" />
      <path d="M16 22 H112" stroke={C.fg} stroke-width="2" stroke-dasharray="4 3" />
      <path d="M146.5 50.3 V65.7 M151.5 44.8 V71.2 M156.5 39.3 V76.7 M161.5 47.0 V69.0 M166.5 42.6 V73.4 M171.5 37.1 V78.9 M176.5 45.9 V70.1 M181.5 49.2 V66.8" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
