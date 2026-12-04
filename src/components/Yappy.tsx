import { YAPPY_PATHS } from '../lib/yappy-art';

/** Yappy, the YappyKit dog (artwork and notes in lib/yappy-art). */
export default function Yappy(props: { class?: string; label?: string; ref?: (el: SVGSVGElement) => void }) {
  return (
    <svg
      ref={props.ref}
      viewBox="0 0 64 74"
      class={props.class}
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : 'true'}
      innerHTML={YAPPY_PATHS}
    />
  );
}
