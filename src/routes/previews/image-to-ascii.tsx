import { C, VIEWBOX, MONO } from './kit';

/** A small picture turned into rows of characters, densest where it is darkest. */
export function Preview() {
  const rows = ['  .:-=+*#', ' .:=+*#%@', '.:-+*#%@@', ' .:=*#%%#', '  .:-=+*:'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="22" width="56" height="60" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <circle cx="42" cy="52" r="18" fill={C.accent} />
      <path d="M78 52h14m-5-5l5 5-5 5" fill="none" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="100" y="16" width="88" height="72" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((r, i) => (
        <text x="106" y={32 + i * 12} font-family={MONO} font-size="10" fill={C.fg} style={{ "white-space": "pre" }}>
          {r}
        </text>
      ))}
    </svg>
  );
}
