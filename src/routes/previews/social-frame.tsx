import { C, VIEWBOX } from './kit';

/**
 * The card picture the social image pages share: the platform's frame at its
 * true proportions, a headline, and its safe area dashed where it has one.
 * Each page's own preview module passes its size.
 */
export function SocialFrame(props: { w: number; h: number; keep?: { x: number; y: number; w: number; h: number } }) {
  const k = Math.min(176 / props.w, 84 / props.h);
  const fw = props.w * k;
  const fh = props.h * k;
  const x = (200 - fw) / 2;
  const y = (104 - fh) / 2;
  const keep = props.keep ? { x: x + props.keep.x * k, y: y + props.keep.y * k, w: props.keep.w * k, h: props.keep.h * k } : { x, y, w: fw, h: fh };
  const pad = Math.min(keep.w, keep.h) * 0.14;
  const line = Math.max(3, Math.min(keep.h * 0.16, 10));
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x={x} y={y} width={fw} height={fh} rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      {props.keep && (
        <rect x={keep.x} y={keep.y} width={keep.w} height={keep.h} fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="4 3" />
      )}
      <rect x={keep.x + pad} y={keep.y + keep.h / 2 - line * 1.2} width={(keep.w - 2 * pad) * 0.8} height={line} rx={line / 2} fill={C.accent} />
      <rect x={keep.x + pad} y={keep.y + keep.h / 2 + line * 0.4} width={(keep.w - 2 * pad) * 0.5} height={line * 0.6} rx={line * 0.3} fill={C.muted} />
    </svg>
  );
}
