import { C, MONO, VIEWBOX } from './kit';

/** A screen of glowing characters with a play button. */
export function Preview() {
  const lines = ['  .:-=+*#%@', ' .:=*#%@@%*', '.:-+#@@@#+-', ' .:=*##*=:.', '  .:-==-:. '];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="34" y="14" width="132" height="76" rx="6" fill={C.fg} />
      {lines.map((l, i) => (
        <text x="46" y={34 + i * 12} font-family={MONO} font-size="11" fill={C.paper} style={{ "white-space": "pre" }}>{l}</text>
      ))}
      <circle cx="148" cy="74" r="9" fill={C.accent} />
      <path d="M145 69 L153 74 L145 79 Z" fill={C.paper} />
    </svg>
  );
}
