import { C, VIEWBOX } from './kit';

/** The same waveform, quiet on the left and louder on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M20.0 47.8 V56.2 M28.0 44.8 V59.2 M36.0 41.8 V62.2 M44.0 46.0 V58.0 M52.0 43.6 V60.4 M60.0 40.6 V63.4 M68.0 45.4 V58.6 M76.0 47.2 V56.8 M84.0 43.0 V61.0 M92.0 41.2 V62.8" stroke={C.muted} stroke-width="3" stroke-linecap="round" />
      <path d="M100 18 V86" stroke={C.border} stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M108.0 42.0 V62.0 M116.0 34.9 V69.1 M124.0 27.8 V76.2 M132.0 37.8 V66.2 M140.0 32.1 V71.9 M148.0 24.9 V79.1 M156.0 36.3 V67.7 M164.0 40.6 V63.4 M172.0 30.6 V73.4 M180.0 26.4 V77.6" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
