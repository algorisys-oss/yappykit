import { C, VIEWBOX } from './kit';

/** A white screen with one dark dead pixel circled, beside the test colours. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="12" width="112" height="70" rx="4" fill={C.paper} stroke={C.border} stroke-width="2.5" />
      <rect x="92" y="38" width="4" height="4" fill={C.fg} />
      <circle cx="94" cy="40" r="10" fill="none" stroke={C.accent} stroke-width="2" />
      <path d="M68 94 h24 M80 82 v12" stroke={C.border} stroke-width="2.5" />
      {['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff'].map((fill, i) => (
        <rect x="150" y={14 + i * 14} width="26" height="10" rx="2" fill={fill} stroke={C.border} stroke-width="1" />
      ))}
    </svg>
  );
}
