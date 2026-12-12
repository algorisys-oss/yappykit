/**
 * The glitch text effect: two copies of the text, in two colours, slid and
 * sliced with clip-path on a stepped animation. The copies come from
 * data-text, so the text is written once in the HTML. With reduced motion
 * the copies hold still as a static colour split.
 */
import { escapeHtml } from './escape';

export interface GlitchSpec {
  text: string;
  a: string;
  b: string;
  /** Offset in px, 1 to 10. */
  intensity: number;
  /** Seconds per loop. */
  speed: number;
}

export function glitchCode(s: GlitchSpec): { html: string; css: string } {
  const o = Math.max(1, Math.min(10, Math.round(s.intensity)));
  const slices = ['inset(10% 0 80% 0)', 'inset(40% 0 43% 0)', 'inset(75% 0 5% 0)', 'inset(25% 0 58% 0)', 'inset(58% 0 31% 0)', 'inset(5% 0 90% 0)'];
  const frames = (shift: number) =>
    slices.map((clip, i) => `  ${Math.round((i / (slices.length - 1)) * 100)}% { clip-path: ${clip}; transform: translate(${(i % 2 ? -1 : 1) * shift}px, ${i % 3 === 0 ? 0 : (i % 2 ? 1 : -1)}px); }`).join('\n');
  const html = `<h1 class="glitch" data-text="${escapeHtml(s.text)}">${escapeHtml(s.text)}</h1>`;
  const css = `.glitch {
  position: relative;
  display: inline-block;
}
.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
}
.glitch::before {
  color: ${s.a};
  left: ${o}px;
  animation: glitch-a ${s.speed}s steps(1, end) infinite;
}
.glitch::after {
  color: ${s.b};
  left: -${o}px;
  animation: glitch-b ${(s.speed * 1.3).toFixed(2)}s steps(1, end) infinite;
}
@keyframes glitch-a {
${frames(o)}
}
@keyframes glitch-b {
${frames(-o)}
}
@media (prefers-reduced-motion: reduce) {
  .glitch::before, .glitch::after {
    animation: none;
    clip-path: inset(50% 0 0 0);
  }
}`;
  return { html, css };
}
