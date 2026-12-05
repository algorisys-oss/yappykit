import { C, VIEWBOX } from './kit';

/** Two channels merging into one. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="72" height="36" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="10" y="56" width="72" height="36" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M17.2 25.5 V34.5 M23.6 22.2 V37.8 M30.0 19.0 V41.0 M36.4 23.5 V36.5 M42.8 20.9 V39.1 M49.2 17.7 V42.3 M55.6 22.8 V37.2 M62.0 24.8 V35.2 M68.4 20.2 V39.8 M74.8 18.3 V41.7" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M17.2 61.6 V86.4 M23.6 64.9 V83.1 M30.0 68.1 V79.9 M36.4 63.6 V84.4 M42.8 66.2 V81.8 M49.2 69.4 V78.6 M55.6 64.2 V83.8 M62.0 62.3 V85.7 M68.4 66.8 V81.2 M74.8 68.8 V79.2" stroke={C.muted} stroke-width="3" stroke-linecap="round" />
      <path d="M86 30 C104 30 104 52 120 52 M86 74 C104 74 104 52 120 52" stroke={C.fg} stroke-width="2" fill="none" />
      <rect x="122" y="32" width="68" height="40" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M129.3 46.8 V57.2 M136.0 43.0 V61.0 M142.7 39.2 V64.8 M149.3 44.5 V59.5 M156.0 41.5 V62.5 M162.7 37.8 V66.2 M169.3 43.8 V60.2 M176.0 46.0 V58.0 M182.7 40.8 V63.2" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
