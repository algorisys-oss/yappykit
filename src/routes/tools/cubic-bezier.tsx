import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ControlGroup, NumberField, RangeField } from '../../components/DesignControls';
import { PresetPicker } from '../../components/CssGenParts';
import { Preview } from '../previews/cubic-bezier';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { bezierAt, bezierCss, clampBezier, BEZIER_PRESETS, type Bezier } from '@core/css/bezier';
import copy from '../../catalogue/cubic-bezier/copy';

/**
 * CSS Cubic Bezier Generator (English only; see src/catalogue).
 *
 * Drag the two handles (or focus one and use the arrow keys) to shape the
 * curve. The preview runs the same timing function beside a linear one, so
 * the difference is something you see rather than read off a graph.
 */

// Plot: x 0..1 across 200 units; y from -1 (bottom) to 2 (top) over 300, so overshoot has room.
const W = 200;
const H = 300;
const px = (x: number) => x * W;
const py = (y: number) => (2 - y) * (H / 3);

export default function Tool() {
  useSeo('cubic-bezier', copy);
  const [curve, setCurve] = createSignal<Bezier>([0.25, 0.1, 0.25, 1]);
  const [duration, setDuration] = createSignal(1.2);
  let svg!: SVGSVGElement;
  let dragging: 0 | 1 | null = null;

  const setHandle = (which: 0 | 1, x: number, y: number) => {
    const c = [...curve()] as [number, number, number, number];
    c[which * 2] = x;
    c[which * 2 + 1] = y;
    setCurve(clampBezier(c));
  };
  const toCurve = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: 2 - ((e.clientY - r.top) / r.height) * 3 };
  };
  const onKey = (which: 0 | 1, e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const [x, y] = [curve()[which * 2]!, curve()[which * 2 + 1]!];
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    setHandle(which, x + m[0], y + m[1]);
  };

  const path = () => {
    const pts = Array.from({ length: 61 }, (_, i) => bezierAt(curve(), i / 60));
    return pts.map((p, i) => `${i ? 'L' : 'M'}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join(' ');
  };
  const current = () => BEZIER_PRESETS.find((p) => bezierCss(p.value) === bezierCss(curve()))?.name ?? null;
  const fn = () => bezierCss(curve());
  const set = (i: number, v: number) => {
    const c = [...curve()] as [number, number, number, number];
    c[i] = v;
    setCurve(clampBezier(c));
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cubic-bezier" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="bezier"
        stageHeight="14rem"
        code={() => `transition-timing-function: ${fn()};\nanimation-timing-function: ${fn()};\n\n/* For example */\n.box {\n  transition: transform ${duration()}s ${fn()};\n}`}
        preview={() => ({
          html: '<div class="lane"><span class="tag">Yours</span><div class="ball a"></div></div><div class="lane"><span class="tag">Linear</span><div class="ball b"></div></div>',
          css:
            `.stage{flex-direction:column;gap:28px;align-items:stretch}` +
            `.lane{position:relative;height:36px;border-bottom:1px dashed currentColor;opacity:.95}` +
            `.tag{position:absolute;left:0;top:-18px;font-size:12px;opacity:.7}` +
            `.ball{position:absolute;bottom:4px;left:0;width:28px;height:28px;border-radius:50%;animation:go ${duration()}s infinite alternate}` +
            `.a{background:#3b82f6;animation-timing-function:${fn()}}.b{background:#94a3b8;animation-timing-function:linear}` +
            `@keyframes go{from{left:0}to{left:calc(100% - 28px)}}`,
        })}
        previewControls={<RangeField id="bezier-duration" label="Duration" value={duration()} min={0.3} max={4} step={0.1} unit="s" onChange={setDuration} />}
      >
        <PresetPicker legend="Start from a curve" names={BEZIER_PRESETS.map((p) => p.name)} current={current()} onPick={(n) => setCurve(BEZIER_PRESETS.find((p) => p.name === n)!.value)} />
        <div>
          <p class="m-0 mb-2 text-sm font-bold">Drag the handles</p>
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            class="block w-full touch-none select-none rounded border border-border bg-bg"
            role="group"
            aria-label="Easing curve editor"
            onPointerMove={(e) => {
              if (dragging === null) return;
              const p = toCurve(e);
              setHandle(dragging, p.x, p.y);
            }}
            onPointerUp={() => (dragging = null)}
            onPointerLeave={() => (dragging = null)}
          >
            <rect x="0" y={py(1)} width={W} height={py(0) - py(1)} fill="var(--zen-color-muted)" />
            <line x1="0" y1={py(0)} x2={W} y2={py(1)} stroke="var(--zen-color-border)" stroke-dasharray="4 4" />
            <line x1={px(0)} y1={py(0)} x2={px(curve()[0])} y2={py(curve()[1])} stroke="var(--zen-color-muted-fg)" stroke-width="1.5" />
            <line x1={px(1)} y1={py(1)} x2={px(curve()[2])} y2={py(curve()[3])} stroke="var(--zen-color-muted-fg)" stroke-width="1.5" />
            <path d={path()} fill="none" stroke="var(--zen-color-primary)" stroke-width="3" />
            <For each={[0, 1] as const}>
              {(which) => (
                <circle
                  cx={px(curve()[which * 2]!)}
                  cy={py(curve()[which * 2 + 1]!)}
                  r="9"
                  tabindex="0"
                  role="slider"
                  aria-label={`Handle ${which + 1}: x ${curve()[which * 2]}, y ${curve()[which * 2 + 1]}. Arrow keys move it.`}
                  aria-valuenow={curve()[which * 2 + 1]}
                  class="cursor-grab outline-none focus-visible:stroke-[var(--zen-color-foreground)]"
                  fill={which === 0 ? 'var(--zen-color-error)' : 'var(--zen-color-success)'}
                  stroke="var(--zen-color-background)"
                  stroke-width="3"
                  onPointerDown={(e) => {
                    dragging = which;
                    svg.setPointerCapture(e.pointerId);
                  }}
                  onKeyDown={(e) => onKey(which, e)}
                />
              )}
            </For>
          </svg>
        </div>
        <ControlGroup legend="Exact values">
          <div class="grid grid-cols-2 gap-3">
            <NumberField id="bezier-x1" label="x1" value={curve()[0]} min={0} step={0.01} onChange={(v) => set(0, v)} />
            <NumberField id="bezier-y1" label="y1" value={curve()[1]} min={-1} step={0.01} onChange={(v) => set(1, v)} />
            <NumberField id="bezier-x2" label="x2" value={curve()[2]} min={0} step={0.01} onChange={(v) => set(2, v)} />
            <NumberField id="bezier-y2" label="y2" value={curve()[3]} min={-1} step={0.01} onChange={(v) => set(3, v)} />
          </div>
        </ControlGroup>
      </CssGenTool>
      <ToolContent route="cubic-bezier" copy={copy} />
    </main>
  );
}
