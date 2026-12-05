import { C, VIEWBOX } from './kit';

/** A tape reel and a compressed waveform with a rising pitch line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="44" cy="52" r="24" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="44" cy="52" r="6" fill={C.accent} />
      <path d="M44 30 V40 M44 64 V74 M22 52 H32 M56 52 H66" stroke={C.accent} stroke-width="2" />
      <path d="M83.2 50.3 V65.7 M89.8 44.8 V71.2 M96.2 39.3 V76.7 M102.8 47.0 V69.0 M109.2 42.6 V73.4 M115.8 37.1 V78.9 M122.2 45.9 V70.1 M128.8 49.2 V66.8 M135.2 41.5 V74.5 M141.8 38.2 V77.8 M148.2 48.1 V67.9 M154.8 43.7 V72.3 M161.2 40.4 V75.6 M167.8 47.0 V69.0 M174.2 51.4 V64.6 M180.8 44.8 V71.2" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M82 34 L182 18" stroke={C.fg} stroke-width="2" stroke-dasharray="4 3" />
    </svg>
  );
}
