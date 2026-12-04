import { C, MONO, VIEWBOX } from './kit';

/** One button in three states: at rest, on hover, and with its keyboard focus ring. */
export function Preview() {
  const button = (x: number, fill: string) => <rect x={x} y="38" width="52" height="24" rx="6" fill={fill} />;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {button(10, C.accent)}
      {button(74, C.fg)}
      <rect x="134" y="34" width="60" height="32" rx="9" fill="none" stroke={C.accent} stroke-width="2.5" />
      {button(138, C.accent)}
      <text x="36" y="80" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>rest</text>
      <text x="100" y="80" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>:hover</text>
      <text x="164" y="80" text-anchor="middle" font-family={MONO} font-size="7" fill={C.muted}>:focus</text>
    </svg>
  );
}
