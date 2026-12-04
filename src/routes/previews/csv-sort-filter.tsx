import { C, VIEWBOX } from './kit';

/** Rows sorted by length, with a funnel keeping some of them. */
export function Preview() {
  const widths = [70, 58, 46, 34, 22];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="10" width="110" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {widths.map((w, i) => (
        <rect x="24" y={20 + i * 14} width={w} height="7" rx="3.5" fill={i < 3 ? C.accent : C.muted} opacity={i < 3 ? 1 : 0.4} />
      ))}
      <path d="M140 24h44l-17 22v22l-10 6v-28z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-linejoin="round" />
      <path d="M104 20v40m-6-6 6 6 6-6" fill="none" stroke={C.fg} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
