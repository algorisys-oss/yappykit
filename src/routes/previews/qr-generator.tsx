import { C, VIEWBOX } from './kit';

/** Three finder squares and a scatter of modules: a QR code inside its white border, beside the text it holds. */
function Finder(props: { x: number; y: number }) {
  return (
    <g>
      <rect x={props.x} y={props.y} width="21" height="21" fill="none" stroke={C.fg} stroke-width="3" />
      <rect x={props.x + 6} y={props.y + 6} width="9" height="9" fill={C.fg} />
    </g>
  );
}

const DOTS = [
  [32, 14], [38, 20], [32, 26], [44, 14], [14, 44], [20, 50], [26, 44], [38, 38], [44, 44], [50, 38], [56, 50], [62, 44], [44, 56], [56, 62], [38, 62], [62, 56], [50, 26],
];

export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="2" y="2" width="80" height="80" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" transform="translate(54 10)" />
      <g transform="translate(64 20)">
        <Finder x={0} y={0} />
        <Finder x={39} y={0} />
        <Finder x={0} y={39} />
        {DOTS.map(([x, y]) => (
          <rect x={x! - 2} y={y! - 2} width="6" height="6" fill={C.accent} />
        ))}
      </g>
      <rect x="148" y="34" width="40" height="6" rx="3" fill={C.muted} />
      <rect x="148" y="48" width="30" height="6" rx="3" fill={C.border} />
      <path d="M140 52 l-6 -4 v8 z" fill={C.accent} />
    </svg>
  );
}
