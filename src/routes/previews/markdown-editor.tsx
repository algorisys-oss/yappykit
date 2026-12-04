import { C, MONO, VIEWBOX } from './kit';

/** An editor pane and a preview pane side by side, with a saved mark. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M100 12 v80" stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="18" y="30" fill={C.accent}># Plan</text>
        <text x="18" y="46" fill={C.muted}>- [x] draft</text>
        <text x="18" y="60" fill={C.muted}>- [ ] send</text>
      </g>
      <rect x="18" y="68" width="2" height="12" fill={C.accent} />
      <text x="108" y="32" fill={C.fg} font-size="12" font-weight="800">Plan</text>
      <rect x="108" y="40" width="9" height="9" rx="2" fill={C.accent} />
      <rect x="121" y="41" width="30" height="7" rx="2" fill={C.muted} />
      <rect x="108" y="54" width="9" height="9" rx="2" fill="none" stroke={C.muted} stroke-width="1.5" />
      <rect x="121" y="55" width="24" height="7" rx="2" fill={C.muted} />
      <circle cx="176" cy="80" r="6" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M173 80 l2 2 l4 -4" stroke={C.accent} stroke-width="1.5" fill="none" stroke-linecap="round" />
    </svg>
  );
}
