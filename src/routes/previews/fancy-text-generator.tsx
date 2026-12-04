import { C, MONO, VIEWBOX } from './kit';

/** One word in several letter styles at once, each with its own copy chip. */
export function Preview() {
  const rows = ['𝐇𝐞𝐲', '𝓗𝓮𝔂', 'ⓗⓔⓨ', 'ʜᴇʏ'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="10" width="54" height="26" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="35" y="28" fill={C.muted} font-size="13" font-family={MONO} text-anchor="middle">
        Hey
      </text>
      {rows.map((r, i) => (
        <g>
          <rect x="72" y={8 + i * 23} width="120" height="20" rx="4" fill={C.paper} stroke={C.border} stroke-width="1.5" />
          <text x="80" y={23 + i * 23} fill={C.fg} font-size="13">
            {r}
          </text>
          <rect x="164" y={12 + i * 23} width="22" height="12" rx="3" fill={i === 0 ? C.accent : C.accentSoft} />
        </g>
      ))}
    </svg>
  );
}
