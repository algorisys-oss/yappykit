import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { GhostButton } from '../../components/DesignControls';
import { PresetPicker } from '../../components/CssGenParts';
import { Preview } from '../previews/clip-path-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { polygonCss, CLIP_SHAPES, type Point } from '@core/css/clip-path';
import copy from '../../catalogue/clip-path-generator/copy';

/**
 * CSS Clip Path Generator (English only; see src/catalogue).
 *
 * Pick a shape, then drag its corners. Points can be added (on the longest
 * edge, so the shape does not change until you move the new one) and
 * removed. Each corner is focusable and moves with the arrow keys.
 */
const MIN_POINTS = 3;
const MAX_POINTS = 24;

const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;

export default function Tool() {
  useSeo('clip-path-generator', copy);
  const [points, setPoints] = createSignal<Point[]>(CLIP_SHAPES.find((s) => s.name === 'Hexagon')!.points.map((p) => ({ ...p })));
  let svg!: SVGSVGElement;
  let dragging: number | null = null;

  const move = (i: number, x: number, y: number) => setPoints((ps) => ps.map((p, j) => (j === i ? { x: clamp(x), y: clamp(y) } : p)));
  const fromEvent = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const addPoint = () =>
    setPoints((ps) => {
      if (ps.length >= MAX_POINTS) return ps;
      let at = 0;
      let best = -1;
      ps.forEach((p, i) => {
        const q = ps[(i + 1) % ps.length]!;
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d > best) [best, at] = [d, i];
      });
      const p = ps[at]!;
      const q = ps[(at + 1) % ps.length]!;
      return [...ps.slice(0, at + 1), { x: clamp((p.x + q.x) / 2), y: clamp((p.y + q.y) / 2) }, ...ps.slice(at + 1)];
    });
  const current = () => CLIP_SHAPES.find((s) => polygonCss(s.points) === polygonCss(points()))?.name ?? null;
  const css = () => polygonCss(points());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="clip-path-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="clip"
        initialBackdrop="checks"
        code={() => `clip-path: ${css()};`}
        preview={() => ({
          html: '<div class="shape"></div>',
          css: `.shape{width:min(260px,80%);aspect-ratio:1;background:linear-gradient(135deg,#7c3aed,#ec4899 55%,#f59e0b);clip-path:${css()}}`,
        })}
      >
        <PresetPicker legend="Start from a shape" names={CLIP_SHAPES.map((s) => s.name)} current={current()} onPick={(n) => setPoints(CLIP_SHAPES.find((s) => s.name === n)!.points.map((p) => ({ ...p })))} />
        <div>
          <p class="m-0 mb-2 text-sm font-bold">Drag the corners</p>
          <svg
            ref={svg}
            viewBox="-4 -4 108 108"
            class="block aspect-square w-full touch-none select-none rounded border border-border bg-bg"
            role="group"
            aria-label="Shape editor"
            onPointerMove={(e) => {
              if (dragging === null) return;
              const p = fromEvent(e);
              // The viewBox has a 4-unit margin, so map back to 0..100 of the box.
              move(dragging, (p.x * 108) / 100 - 4, (p.y * 108) / 100 - 4);
            }}
            onPointerUp={() => (dragging = null)}
            onPointerLeave={() => (dragging = null)}
          >
            <rect x="0" y="0" width="100" height="100" fill="var(--zen-color-muted)" stroke="var(--zen-color-border)" stroke-width="0.5" />
            <polygon points={points().map((p) => `${p.x},${p.y}`).join(' ')} fill="var(--zen-color-primary-soft)" stroke="var(--zen-color-primary)" stroke-width="0.8" />
            <For each={points()}>
              {(p, i) => (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="3"
                  tabindex="0"
                  role="slider"
                  aria-label={`Corner ${i() + 1} of ${points().length}: ${p.x}% across, ${p.y}% down. Arrow keys move it.`}
                  aria-valuenow={p.x}
                  class="cursor-grab outline-none"
                  fill="var(--zen-color-primary)"
                  stroke="var(--zen-color-background)"
                  stroke-width="1"
                  onPointerDown={(e) => {
                    dragging = i();
                    svg.setPointerCapture(e.pointerId);
                  }}
                  onKeyDown={(e) => {
                    const s = e.shiftKey ? 5 : 1;
                    const m: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
                    const d = m[e.key];
                    if (!d) return;
                    e.preventDefault();
                    move(i(), p.x + d[0], p.y + d[1]);
                  }}
                />
              )}
            </For>
          </svg>
          <div class="mt-2 flex flex-wrap gap-2">
            <GhostButton onClick={addPoint} disabled={points().length >= MAX_POINTS}>Add a corner</GhostButton>
            <GhostButton onClick={() => setPoints((ps) => ps.slice(0, -1))} disabled={points().length <= MIN_POINTS}>Remove the last corner</GhostButton>
          </div>
          <p class="m-0 mt-2 text-xs text-muted">{points().length} corners. A new corner goes in the middle of the longest edge; drag it out to change the shape.</p>
        </div>
      </CssGenTool>
      <ToolContent route="clip-path-generator" copy={copy} />
    </main>
  );
}
