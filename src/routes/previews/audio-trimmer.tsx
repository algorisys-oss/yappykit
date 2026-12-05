import { C, VIEWBOX } from './kit';

/** A waveform with the kept stretch marked between two handles. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="58" y="16" width="84" height="72" fill={C.accentSoft} />
      <path d="M18.3 41.5 V62.5 M26.9 34.0 V70.0 M35.5 26.5 V77.5 M44.1 37.0 V67.0 M52.7 31.0 V73.0 M61.3 23.5 V80.5 M69.9 35.5 V68.5 M78.5 40.0 V64.0 M87.1 29.5 V74.5 M95.7 25.0 V79.0 M104.3 38.5 V65.5 M112.9 32.5 V71.5 M121.5 28.0 V76.0 M130.1 37.0 V67.0 M138.7 43.0 V61.0 M147.3 34.0 V70.0 M155.9 26.5 V77.5 M164.5 31.0 V73.0 M173.1 40.0 V64.0 M181.7 35.5 V68.5" stroke={C.muted} stroke-width="3" stroke-linecap="round" />
      <path d="M18.3 51 V53 M26.9 51 V53 M35.5 51 V53 M44.1 51 V53 M52.7 51 V53 M61.3 23.5 V80.5 M69.9 35.5 V68.5 M78.5 40.0 V64.0 M87.1 29.5 V74.5 M95.7 25.0 V79.0 M104.3 38.5 V65.5 M112.9 32.5 V71.5 M121.5 28.0 V76.0 M130.1 37.0 V67.0 M138.7 43.0 V61.0 M147.3 51 V53 M155.9 51 V53 M164.5 51 V53 M173.1 51 V53 M181.7 51 V53" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M58 14 V90 M142 14 V90" stroke={C.fg} stroke-width="2.5" />
    </svg>
  );
}
