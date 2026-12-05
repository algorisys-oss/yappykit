import { C, VIEWBOX } from './kit';

/** A document with a heading, a list and a table becomes a PDF page with the same parts. */
export function Preview() {
  const page = (x: number, stroke: string) => (
    <>
      <rect x={x} y="10" width="64" height="84" rx="4" fill={C.paper} stroke={stroke} stroke-width="2" />
      <rect x={x + 8} y="18" width="36" height="6" rx="3" fill={C.fg} />
      <rect x={x + 8} y="30" width="48" height="4" rx="2" fill={C.border} />
      <g fill={C.accent}>
        <circle cx={x + 10} cy="44" r="2" />
        <circle cx={x + 10} cy="52" r="2" />
      </g>
      <g fill={C.border}>
        <rect x={x + 16} y="42" width="30" height="4" rx="2" />
        <rect x={x + 16} y="50" width="24" height="4" rx="2" />
      </g>
      <rect x={x + 8} y="62" width="48" height="22" rx="1" fill="none" stroke={C.border} stroke-width="1.5" />
      <rect x={x + 8} y="62" width="48" height="7" fill={C.accentSoft} />
      <path d={`M${x + 32} 62v22M${x + 8} 76h48`} stroke={C.border} stroke-width="1.5" />
    </>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {page(16, C.border)}
      <path d="M88 52h20" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M104 46l7 6-7 6" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      {page(120, C.fg)}
    </svg>
  );
}
