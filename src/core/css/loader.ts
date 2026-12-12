/**
 * Loading spinners in plain HTML and CSS. Every one is announced to screen
 * readers ("Loading" in a status region) and slows to a gentle pulse for
 * people who ask their system for reduced motion, because a spinning or
 * bouncing shape is exactly what that setting is for.
 */
export const LOADER_KINDS = ['ring', 'dots', 'bars', 'pulse', 'dual-ring'] as const;
export type LoaderKind = (typeof LOADER_KINDS)[number];

export interface LoaderSpec {
  kind: LoaderKind;
  color: string;
  /** Overall size in px. */
  size: number;
  /** Seconds per cycle. */
  speed: number;
}

const SR = '.visually-hidden {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}';
const REDUCED = '@media (prefers-reduced-motion: reduce) {\n  .loader, .loader * {\n    animation-duration: 3s !important;\n    animation-name: loader-fade !important;\n  }\n}\n@keyframes loader-fade {\n  50% { opacity: 0.4; }\n}';

export function loaderCode({ kind, color, size, speed }: LoaderSpec): { html: string; css: string } {
  const s = Math.round(size);
  const t = `${speed}s`;
  const thick = Math.max(2, Math.round(s / 8));
  let inner = '';
  let css = '';
  switch (kind) {
    case 'ring':
      css = `.loader {\n  width: ${s}px;\n  height: ${s}px;\n  border: ${thick}px solid color-mix(in srgb, ${color} 20%, transparent);\n  border-top-color: ${color};\n  border-radius: 50%;\n  animation: loader-spin ${t} linear infinite;\n}\n@keyframes loader-spin {\n  to { transform: rotate(360deg); }\n}`;
      break;
    case 'dual-ring':
      css = `.loader {\n  width: ${s}px;\n  height: ${s}px;\n  border: ${thick}px solid transparent;\n  border-top-color: ${color};\n  border-bottom-color: ${color};\n  border-radius: 50%;\n  animation: loader-spin ${t} linear infinite;\n}\n@keyframes loader-spin {\n  to { transform: rotate(360deg); }\n}`;
      break;
    case 'dots': {
      const d = Math.round(s / 4);
      inner = '<span></span><span></span><span></span>';
      css = `.loader {\n  display: flex;\n  gap: ${Math.round(d / 2)}px;\n  align-items: center;\n  height: ${s}px;\n}\n.loader span {\n  width: ${d}px;\n  height: ${d}px;\n  border-radius: 50%;\n  background: ${color};\n  animation: loader-bounce ${t} ease-in-out infinite;\n}\n.loader span:nth-child(2) { animation-delay: ${speed / 6}s; }\n.loader span:nth-child(3) { animation-delay: ${(speed / 3).toFixed(2)}s; }\n@keyframes loader-bounce {\n  0%, 80%, 100% { transform: scale(0.4); opacity: 0.5; }\n  40% { transform: scale(1); opacity: 1; }\n}`;
      break;
    }
    case 'bars': {
      const w = Math.max(3, Math.round(s / 7));
      inner = '<span></span><span></span><span></span><span></span>';
      css = `.loader {\n  display: flex;\n  gap: ${w}px;\n  align-items: center;\n  height: ${s}px;\n}\n.loader span {\n  width: ${w}px;\n  height: 100%;\n  border-radius: ${Math.round(w / 2)}px;\n  background: ${color};\n  animation: loader-bars ${t} ease-in-out infinite;\n}\n.loader span:nth-child(2) { animation-delay: ${speed / 8}s; }\n.loader span:nth-child(3) { animation-delay: ${speed / 4}s; }\n.loader span:nth-child(4) { animation-delay: ${(speed * 3) / 8}s; }\n@keyframes loader-bars {\n  0%, 100% { transform: scaleY(0.35); }\n  50% { transform: scaleY(1); }\n}`;
      break;
    }
    case 'pulse':
      css = `.loader {\n  width: ${s}px;\n  height: ${s}px;\n  border-radius: 50%;\n  background: ${color};\n  animation: loader-pulse ${t} ease-out infinite;\n}\n@keyframes loader-pulse {\n  0% { transform: scale(0.2); opacity: 1; }\n  100% { transform: scale(1); opacity: 0; }\n}`;
      break;
  }
  return {
    html: `<div class="loader" role="status">${inner}<span class="visually-hidden">Loading…</span></div>`,
    css: `${css}\n${SR}\n${REDUCED}`,
  };
}
