import { C, MONO, VIEWBOX } from './kit';

/** Plain phrases on the left, the same phrases as CamelCase hashtags on the right. */
export function Preview() {
  const rows = [
    ['summer sale', '#SummerSale'],
    ['beach day', '#BeachDay'],
    ['sunset', '#Sunset'],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="78" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="112" y="14" width="80" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      {rows.map(([plain, tag], i) => (
        <>
          <text x="16" y={38 + i * 20} fill={C.muted} font-size="9" font-family={MONO}>
            {plain}
          </text>
          <text x="120" y={38 + i * 20} fill={C.accent} font-size="9" font-weight="700" font-family={MONO}>
            {tag}
          </text>
        </>
      ))}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M92 52 h12" />
        <path d="M100 47 l5 5 l-5 5" />
      </g>
    </svg>
  );
}
