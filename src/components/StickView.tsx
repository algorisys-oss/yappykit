/**
 * One analogue stick drawn as a circle with a dot where the stick is, and
 * optional rings for the deadzone limits. Shared by the gamepad tester and
 * the stick drift test.
 */
export default function StickView(props: { x: number; y: number; label: string; rings?: readonly number[]; size?: number }) {
  const size = () => props.size ?? 120;
  const r = () => size() / 2 - 6;
  const c = () => size() / 2;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  return (
    <figure class="m-0 text-center">
      <svg width={size()} height={size()} viewBox={`0 0 ${size()} ${size()}`} role="img" aria-label={`${props.label}: x ${props.x.toFixed(2)}, y ${props.y.toFixed(2)}`}>
        <circle cx={c()} cy={c()} r={r()} fill="var(--zen-color-muted)" stroke="var(--zen-color-border)" stroke-width="2" />
        <line x1={c() - r()} y1={c()} x2={c() + r()} y2={c()} stroke="var(--zen-color-border)" stroke-width="1" />
        <line x1={c()} y1={c() - r()} x2={c()} y2={c() + r()} stroke="var(--zen-color-border)" stroke-width="1" />
        {(props.rings ?? []).map((ring) => (
          <circle cx={c()} cy={c()} r={r() * ring} fill="none" stroke="var(--zen-color-muted-fg)" stroke-width="1" stroke-dasharray="3 3" />
        ))}
        <circle cx={c() + clamp(props.x) * r()} cy={c() + clamp(props.y) * r()} r="7" fill="var(--zen-color-primary)" />
      </svg>
      <figcaption class="mt-1 font-mono text-xs text-muted">
        {props.label} {props.x.toFixed(2)}, {props.y.toFixed(2)}
      </figcaption>
    </figure>
  );
}
