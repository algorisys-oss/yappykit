import { createEffect, createMemo, createSignal, For, Index, on, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';
import { GhostButton } from './DesignControls';
import { useI18n } from '../i18n/runtime';
import { usePasteFiles, isPdf } from '../lib/paste';
import { runOnce, workerOrNull } from '@core/workers/once';
import { PdfReadError } from '@core/pdf/merge';
import { openPdfView, PdfLockedError, type PdfView } from '@core/pdf/edit/render';
import { nudge, toFields, fromFields, type Point, type Rect } from '@core/pdf/edit/geometry';
import { rectFromDrag, isDegenerate } from '@core/redact/regions';
import {
  INK,
  HIGHLIGHT,
  HIGHLIGHT_OPACITY,
  STROKE,
  history,
  change,
  undo,
  redo,
  lineFromDrag,
  lineEnds,
  arrowHead,
  inkFromStrokes,
  simplify,
  defaultItem,
  type History,
  type InkColor,
  type Item,
  type Kind,
  type TextItem,
  type BoxItem,
  type ImageItem,
} from '@core/pdf/edit/model';
import { editedName, TEXT_LEADING, type EditResult, type PageOp } from '@core/pdf/edit/apply';
import type { EditJob } from '@core/pdf/edit/edit.worker';

/**
 * The shared parts of the PDF tools that place marks on pages: Sign a PDF,
 * the PDF Annotator and the PDF Editor.
 *
 * - loadPdf / PdfPicker: read a picked file (page count and encryption in a
 *   worker with pdf-lib, the picture with pdf.js).
 * - PageSurface: one page drawn by pdf.js with its marks on top. Marks are
 *   drawn by dragging, moved by dragging or with the arrow keys, resized from
 *   the corner handle or with Shift and an arrow.
 * - ItemPanel: the selected mark as numbers in points, plus its text, size
 *   and colour, so nothing depends on a steady hand or a mouse.
 * - MarkupWorkbench: the whole annotate workflow, with undo, and optionally
 *   page operations (the editor).
 *
 * Imported by those tool routes only.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../core/pdf/edit/edit.worker.ts', import.meta.url), { type: 'module' }));

export function runEdit<T>(job: EditJob): Promise<T> {
  return runOnce<EditJob, T>(makeWorker, job);
}

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
export const pagesText = (n: number) => (n === 1 ? '1 page' : `${n.toLocaleString('en')} pages`);
const css = (c: [number, number, number]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

// ---- Loading ------------------------------------------------------------

export interface LoadedPdf {
  name: string;
  size: number;
  bytes: Uint8Array;
  view: PdfView;
  /** Each page as seen, in points. */
  sizes: { width: number; height: number }[];
  hasFormFields: boolean;
}

export type LoadFailure = 'encrypted' | 'unreadable';

export async function loadPdf(file: File): Promise<LoadedPdf | LoadFailure> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let info: { pages: number; hasFormFields: boolean };
  try {
    info = await runEdit({ op: 'inspect', bytes: bytes.slice() });
  } catch (err) {
    return err instanceof Error && err.message === new PdfReadError('encrypted').message ? 'encrypted' : 'unreadable';
  }
  let view: PdfView;
  try {
    view = await openPdfView(bytes);
  } catch (err) {
    return err instanceof PdfLockedError ? 'encrypted' : 'unreadable';
  }
  const sizes = [];
  for (let i = 0; i < view.pages; i++) sizes.push(await view.size(i));
  return { name: file.name, size: file.size, bytes, view, sizes, hasFormFields: info.hasFormFields };
}

/** The file input with its states: reading, and the two honest failures. */
export function PdfPicker(props: { id: string; onLoad: (pdf: LoadedPdf) => void; source: LoadedPdf | null }) {
  const { m, path } = useI18n();
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<LoadFailure | null>(null);
  let current: LoadedPdf | null = null;
  onCleanup(() => current?.view.destroy());

  async function accept(file: File) {
    setError(null);
    setBusy(true);
    try {
      const out = await loadPdf(file);
      if (typeof out === 'string') return setError(out);
      current?.view.destroy();
      current = out;
      props.onLoad(out);
    } finally {
      setBusy(false);
    }
  }
  usePasteFiles(isPdf, (files) => void accept(files[0]!));

  return (
    <div>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        Choose a PDF
      </label>
      <input
        id={props.id}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) void accept(f);
        }}
        class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
      />
      <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
      <Show when={busy()}>
        <p class="mt-2 text-sm text-muted" role="status">
          Reading the PDF…
        </p>
      </Show>
      <Show when={props.source && !busy()}>
        <p class="mt-2 text-xs text-muted">
          {props.source!.name} · {pagesText(props.source!.sizes.length)} · {kb(props.source!.size)}
        </p>
      </Show>
      <Show when={error()}>
        <p class="mt-3 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          <Show
            when={error() === 'encrypted'}
            fallback="This file could not be read as a PDF. It may be damaged, or not a PDF at all."
          >
            This PDF is password-protected, and a locked file cannot be changed. Remove the password first, then open it here again.{' '}
            <a href={path('pdf-password')} class="text-accent underline">
              Open the password tool
            </a>
          </Show>
        </p>
      </Show>
    </div>
  );
}

// ---- The page with its marks -------------------------------------------

export type Tool = 'select' | Exclude<Kind, 'image'>;

export const KIND_LABEL: Record<Kind, string> = {
  text: 'Text box',
  highlight: 'Highlight',
  rect: 'Box',
  line: 'Line',
  arrow: 'Arrow',
  ink: 'Pen stroke',
  image: 'Signature',
};

/** One keyboard step, as a share of the page: a two-hundredth, or ten times that with Alt. */
const STEP = 0.005;

const describe = (item: Item): string => {
  const what = KIND_LABEL[item.kind];
  return item.kind === 'text' ? `${what}: ${item.text.slice(0, 40)}` : what;
};

/** Height over width of an image mark in page fractions, kept while it is resized. */
const aspectOf = (item: Item) => (item.kind === 'image' ? item.rect.h / item.rect.w : undefined);

export function PageSurface(props: {
  pdf: LoadedPdf;
  page: number;
  items: Item[];
  selected: number | null;
  tool: Tool;
  color: InkColor;
  /** PNG object URLs by image key. */
  images?: Record<string, string>;
  nextId: () => number;
  onSelect: (id: number | null) => void;
  /** A changed list; `transient` while a drag is under way. */
  onChange: (items: Item[], transient?: boolean) => void;
}) {
  let surface!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  const [width, setWidth] = createSignal(0);
  const [drag, setDrag] = createSignal<{ start: Point; current: Point } | null>(null);
  const [stroke, setStroke] = createSignal<Point[] | null>(null);
  let grab: { id: number; start: Point; rect: Rect; resize: boolean; moved: boolean } | null = null;

  const seen = () => props.pdf.sizes[props.page]!;
  /** CSS pixels per point. */
  const scale = () => (width() || 1) / seen().width;
  const heightPx = () => width() * (seen().height / seen().width);
  const onPage = createMemo(() => props.items.filter((it) => it.page === props.page));

  onMount(() => {
    const ro = new ResizeObserver(() => setWidth(surface.clientWidth));
    ro.observe(surface);
    setWidth(surface.clientWidth);
    onCleanup(() => ro.disconnect());
  });

  createEffect(
    on([() => props.pdf, () => props.page], () => {
      void props.pdf.view.render(props.page, canvas, Math.max(320, surface.clientWidth || 600)).catch(() => {});
    }),
  );

  const pointFrom = (e: PointerEvent): Point => {
    const b = surface.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) };
  };

  const replace = (id: number, next: Item, transient?: boolean) => props.onChange(props.items.map((it) => (it.id === id ? next : it)), transient);
  const remove = (id: number) => {
    props.onChange(props.items.filter((it) => it.id !== id));
    props.onSelect(null);
  };
  const add = (item: Item) => {
    props.onChange([...props.items, item]);
    props.onSelect(item.id);
  };

  function onSurfaceDown(e: PointerEvent) {
    if (e.target !== surface && e.target !== canvas) return;
    if (props.tool === 'select') return props.onSelect(null);
    e.preventDefault();
    surface.setPointerCapture(e.pointerId);
    const p = pointFrom(e);
    if (props.tool === 'ink') setStroke([p]);
    else setDrag({ start: p, current: p });
  }

  function onSurfaceMove(e: PointerEvent) {
    const d = drag();
    if (d) setDrag({ start: d.start, current: pointFrom(e) });
    const s = stroke();
    if (s) setStroke([...s, pointFrom(e)]);
  }

  function onSurfaceUp() {
    const s = stroke();
    if (s) {
      setStroke(null);
      const ink = inkFromStrokes([simplify(s, 0.002)]);
      add({ id: props.nextId(), page: props.page, kind: 'ink', color: props.color, ...ink });
      return;
    }
    const d = drag();
    setDrag(null);
    if (!d) return;
    const id = props.nextId();
    const tool = props.tool;
    if (tool === 'line' || tool === 'arrow') {
      const line = lineFromDrag(d.start, d.current);
      if (Math.hypot(line.rect.w, line.rect.h) < 0.01) return;
      return add({ id, page: props.page, kind: tool, color: props.color, ...line });
    }
    const rect = rectFromDrag(d.start, d.current);
    if (tool === 'text') {
      // A click without a drag puts a text box at that point, which is how a
      // form with no fillable fields gets filled in.
      const size = 12;
      const r = isDegenerate(rect)
        ? { x: d.start.x, y: Math.max(0, d.start.y - (size * 0.6) / seen().height), w: Math.min(0.4, 1 - d.start.x), h: (size * TEXT_LEADING) / seen().height }
        : rect;
      return add({ id, page: props.page, kind: 'text', rect: r, text: '', size, color: props.color });
    }
    if (isDegenerate(rect)) return;
    if (tool === 'highlight') add({ id, page: props.page, kind: 'highlight', rect });
    else if (tool === 'rect') add({ id, page: props.page, kind: 'rect', rect, color: props.color });
  }

  function onItemDown(e: PointerEvent, item: Item, resize: boolean) {
    if (props.tool !== 'select') return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    props.onSelect(item.id);
    grab = { id: item.id, start: pointFrom(e), rect: item.rect, resize, moved: false };
  }

  function onItemMove(e: PointerEvent) {
    if (!grab) return;
    const item = props.items.find((it) => it.id === grab!.id);
    if (!item) return;
    const p = pointFrom(e);
    const dx = p.x - grab.start.x;
    const dy = p.y - grab.start.y;
    if (!grab.moved && Math.hypot(dx, dy) < 0.003) return;
    grab.moved = true;
    const r = grab.rect;
    let rect: Rect;
    if (grab.resize) {
      const aspect = aspectOf(item);
      const w = Math.min(1 - r.x, Math.max(0.01, r.w + dx));
      const h = aspect ? w * aspect : Math.min(1 - r.y, Math.max(0.005, r.h + dy));
      rect = aspect && r.y + h > 1 ? r : { ...r, w, h };
    } else {
      rect = { ...r, x: Math.min(1 - r.w, Math.max(0, r.x + dx)), y: Math.min(1 - r.h, Math.max(0, r.y + dy)) };
    }
    replace(item.id, { ...item, rect } as Item, true);
  }

  function onItemUp() {
    if (!grab) return;
    const item = props.items.find((it) => it.id === grab!.id);
    if (grab.moved && item) replace(item.id, item);
    grab = null;
  }

  function onItemKey(e: KeyboardEvent, item: Item) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      return remove(item.id);
    }
    if (e.key === 'Escape') return props.onSelect(null);
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    replace(item.id, { ...item, rect: nudge(item.rect, e.key, e.shiftKey, e.altKey ? STEP * 10 : STEP, aspectOf(item)) } as Item);
  }

  const pct = (r: Rect): JSX.CSSProperties => ({ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` });
  const px = (p: Point) => ({ x: p.x * width(), y: p.y * heightPx() });
  const strokeW = () => Math.max(1, STROKE * scale());
  const paths = createMemo(() =>
    onPage().flatMap((item) => {
      if (item.kind === 'line' || item.kind === 'arrow') {
        const ends = lineEnds(item);
        const a = px(ends.start);
        const b = px(ends.end);
        let d = `M${a.x} ${a.y} L${b.x} ${b.y}`;
        if (item.kind === 'arrow') {
          for (const barb of arrowHead(a, b, STROKE * 5 * scale())) d += ` M${b.x} ${b.y} L${barb.x} ${barb.y}`;
        }
        return [{ d, stroke: css(INK[item.color]) }];
      }
      if (item.kind === 'ink') {
        const r = item.rect;
        const d = item.strokes
          .map((st) => {
            const pts = st.map((p) => px({ x: r.x + p.x * r.w, y: r.y + p.y * r.h }));
            // A single dot still needs a segment for its round cap to show.
            return pts.map((q, k) => `${k === 0 ? 'M' : 'L'}${q.x} ${q.y}`).join(' ') + (pts.length === 1 ? ' l0.01 0' : '');
          })
          .join(' ');
        return [{ d, stroke: css(INK[item.color]) }];
      }
      return [];
    }),
  );
  const liveRect = () => {
    const d = drag();
    return d && props.tool !== 'line' && props.tool !== 'arrow' ? rectFromDrag(d.start, d.current) : null;
  };
  const liveLine = () => {
    const d = drag();
    return d && (props.tool === 'line' || props.tool === 'arrow') ? d : null;
  };

  return (
    <div
      ref={surface}
      onPointerDown={onSurfaceDown}
      onPointerMove={onSurfaceMove}
      onPointerUp={onSurfaceUp}
      onPointerCancel={() => {
        setDrag(null);
        setStroke(null);
      }}
      class={`relative w-full touch-none select-none rounded border border-border bg-surface ${props.tool === 'select' ? '' : 'cursor-crosshair'}`}
      style={{ 'aspect-ratio': `${seen().width} / ${seen().height}` }}
    >
      <canvas ref={canvas} aria-hidden="true" class="absolute inset-0 block h-full w-full rounded" />

      {/* Lines, arrows and ink are drawn in one layer in pixels, so arrow heads keep their shape however the box is stretched. */}
      <svg class="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <For each={paths()}>
          {(d) => <path d={d.d} fill="none" stroke={d.stroke} stroke-width={strokeW()} stroke-linecap="round" stroke-linejoin="round" />}
        </For>
        <Show when={stroke()}>
          {(s) => (
            <path
              d={s().map((p, k) => `${k === 0 ? 'M' : 'L'}${px(p).x} ${px(p).y}`).join(' ')}
              fill="none"
              stroke={css(INK[props.color])}
              stroke-width={strokeW()}
              stroke-linecap="round"
            />
          )}
        </Show>
        <Show when={liveLine()}>
          {(d) => (
            <line
              x1={px(d().start).x}
              y1={px(d().start).y}
              x2={px(d().current).x}
              y2={px(d().current).y}
              stroke={css(INK[props.color])}
              stroke-width={strokeW()}
              stroke-linecap="round"
            />
          )}
        </Show>
      </svg>

      <Index each={onPage()}>
        {(item) => {
          const selected = () => props.selected === item().id;
          return (
            <div
              tabindex="0"
              role="button"
              aria-pressed={selected()}
              aria-label={`${describe(item())}. Arrow keys move it, Shift and an arrow resizes it, Delete removes it.`}
              onFocus={() => props.onSelect(item().id)}
              onKeyDown={(e) => onItemKey(e, item())}
              onPointerDown={(e) => onItemDown(e, item(), false)}
              onPointerMove={onItemMove}
              onPointerUp={onItemUp}
              class={`absolute box-border outline-none ${props.tool === 'select' ? 'cursor-move' : 'pointer-events-none'} ${selected() ? 'ring-2 ring-accent' : 'focus-visible:ring-2 focus-visible:ring-accent'}`}
              style={{ ...pct(item().rect), 'min-height': '6px', 'min-width': '6px' }}
            >
              <Show when={item().kind === 'text' && (item() as TextItem)}>
                {(t) => (
                  <span
                    class="pointer-events-none absolute left-0 top-0 block w-full whitespace-pre-wrap break-words"
                    style={{
                      'font-family': 'Helvetica, Arial, sans-serif',
                      'font-size': `${t().size * scale()}px`,
                      'line-height': String(TEXT_LEADING),
                      color: css(INK[t().color]),
                    }}
                  >
                    {t().text}
                  </span>
                )}
              </Show>
              <Show when={item().kind === 'highlight'}>
                <span class="pointer-events-none absolute inset-0" style={{ background: css(HIGHLIGHT), opacity: HIGHLIGHT_OPACITY, 'mix-blend-mode': 'multiply' }} />
              </Show>
              <Show when={item().kind === 'rect' && (item() as BoxItem)}>
                {(b) => <span class="pointer-events-none absolute inset-0 box-border" style={{ border: `${strokeW()}px solid ${css(INK[b().color])}` }} />}
              </Show>
              <Show when={item().kind === 'image' && (item() as ImageItem)}>
                {(img) => <img src={props.images?.[img().image]} alt="" draggable={false} class="pointer-events-none absolute inset-0 h-full w-full" />}
              </Show>
              <Show when={selected() && props.tool === 'select'}>
                <span
                  aria-hidden="true"
                  onPointerDown={(e) => onItemDown(e, item(), true)}
                  onPointerMove={onItemMove}
                  onPointerUp={onItemUp}
                  class="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-accent bg-bg"
                />
              </Show>
            </div>
          );
        }}
      </Index>

      <Show when={liveRect()}>
        {(r) => <span class="pointer-events-none absolute border-2 border-dashed border-accent" style={pct(r())} />}
      </Show>
    </div>
  );
}

// ---- The selected mark as numbers ---------------------------------------

const fieldClass = 'min-h-11 w-full min-w-0 box-border rounded border border-border bg-bg px-2 text-sm text-fg font-mono';

export function ItemPanel(props: {
  item: Item;
  pageSize: { width: number; height: number };
  onChange: (item: Item, transient?: boolean) => void;
  onRemove: () => void;
}) {
  const fields = () => toFields(props.item.rect, props.pageSize.width, props.pageSize.height);
  const setField = (key: 'left' | 'top' | 'width' | 'height', raw: string) => {
    const n = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(n)) return;
    const f = { ...fields(), [key]: n };
    const item = props.item;
    // A picture keeps its shape: a typed width sets the height and the other way round.
    if (item.kind === 'image') {
      const ratio = fields().height / fields().width;
      if (key === 'width') f.height = n * ratio;
      if (key === 'height') f.width = n / ratio;
    }
    props.onChange({ ...item, rect: fromFields(f, props.pageSize.width, props.pageSize.height) } as Item);
  };
  const label = () => KIND_LABEL[props.item.kind];

  return (
    <fieldset class="m-0 min-w-0 space-y-3 rounded border border-border p-3">
      <legend class="px-1 text-sm font-medium">{label()}, in points from the top left</legend>
      <Show when={props.item.kind === 'text' && props.item}>
        {(t) => (
          <div class="space-y-3">
            <label class="block text-sm font-medium">
              Text
              <textarea
                rows="3"
                value={t().text}
                onInput={(e) => props.onChange({ ...t(), text: e.currentTarget.value }, true)}
                onChange={(e) => props.onChange({ ...t(), text: e.currentTarget.value })}
                class="mt-1 box-border block w-full rounded border border-border bg-bg p-2 text-sm text-fg"
              />
            </label>
            <label class="block max-w-40 text-xs text-muted">
              Size, in points
              <input
                type="number"
                min="4"
                max="96"
                step="1"
                value={t().size}
                onChange={(e) => {
                  const n = Number(e.currentTarget.value);
                  if (Number.isFinite(n) && n >= 4 && n <= 96) props.onChange({ ...t(), size: n });
                }}
                class={fieldClass}
              />
            </label>
          </div>
        )}
      </Show>
      <div class="grid grid-cols-2 items-end gap-2 sm:grid-cols-4">
        <For each={[['left', 'Left'], ['top', 'Top'], ['width', 'Width'], ['height', 'Height']] as const}>
          {([key, name]) => (
            <label class="block min-w-0 text-xs text-muted">
              {name}
              <input
                type="number"
                inputmode="decimal"
                step="1"
                aria-label={`${label()} ${name.toLowerCase()} in points`}
                value={fields()[key]}
                onChange={(e) => setField(key, e.currentTarget.value)}
                class={fieldClass}
              />
            </label>
          )}
        </For>
      </div>
      <button
        type="button"
        onClick={() => props.onRemove()}
        class="min-h-11 rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-danger"
      >
        Remove this {label().toLowerCase()}
      </button>
    </fieldset>
  );
}

// ---- The annotate workflow ----------------------------------------------

interface MarkupState {
  items: Item[];
  /** Output pages in order; only the editor changes it. */
  pages: PageOp[];
}

const TOOLS: { value: Tool; label: string; add: string }[] = [
  { value: 'select', label: 'Select', add: '' },
  { value: 'text', label: 'Text', add: 'Add a text box' },
  { value: 'highlight', label: 'Highlight', add: 'Add a highlight' },
  { value: 'rect', label: 'Box', add: 'Add a box' },
  { value: 'line', label: 'Line', add: 'Add a line' },
  { value: 'arrow', label: 'Arrow', add: 'Add an arrow' },
  { value: 'ink', label: 'Pen', add: 'Add a pen stroke' },
];

const COLORS: { value: InkColor; label: string }[] = [
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
  { value: 'red', label: 'Red' },
];

const HINT: Record<Tool, string> = {
  select: 'Click a mark to select it, then drag it, or drag its corner to resize. With the keyboard: Tab to a mark, arrow keys move it, Shift and an arrow resizes it, Alt takes bigger steps.',
  text: 'Click where the text should start, or drag a box for it, then type in the Text field below.',
  highlight: 'Drag across the lines to highlight.',
  rect: 'Drag to draw a box.',
  line: 'Drag from one end of the line to the other.',
  arrow: 'Drag from the tail to where the arrow should point.',
  ink: 'Draw with the mouse, a pen or a finger. Each stroke is its own mark.',
};

function Thumb(props: { pdf: LoadedPdf; page: number; rotate: number }) {
  let canvas!: HTMLCanvasElement;
  onMount(() => void props.pdf.view.render(props.page, canvas, 56).catch(() => {}));
  const s = () => props.pdf.sizes[props.page]!;
  return (
    <span class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-border bg-bg">
      <canvas
        ref={canvas}
        aria-hidden="true"
        class="block max-h-14 max-w-14 transition-transform"
        style={{ transform: `rotate(${props.rotate}deg)`, 'aspect-ratio': `${s().width} / ${s().height}` }}
      />
    </span>
  );
}

export function MarkupWorkbench(props: { pdf: LoadedPdf; tool: string; pageOps: boolean; saveLabel: string }) {
  const all = () => props.pdf.sizes.map((_, i) => ({ from: i, rotate: 0 }));
  const [h, setH] = createSignal<History<MarkupState>>(history({ items: [], pages: all() }));
  const [page, setPage] = createSignal(0);
  const [tool, setTool] = createSignal<Tool>('select');
  const [color, setColor] = createSignal<InkColor>('red');
  const [selected, setSelected] = createSignal<number | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<{ url: string; name: string; bytes: number; pages: number; marks: number; missing: string[] } | null>(null);
  let id = 1;

  const state = () => h().present;
  const items = () => state().items;
  const selectedItem = () => items().find((it) => it.id === selected()) ?? null;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
  };
  onCleanup(clearResult);

  const commit = (next: MarkupState, transient = false) => {
    clearResult();
    setH(change(h(), next, transient));
  };
  const setItems = (next: Item[], transient?: boolean) => commit({ ...state(), items: next }, transient);
  const setPages = (next: PageOp[]) => commit({ ...state(), pages: next });

  const step = (dir: 'undo' | 'redo') => {
    clearResult();
    setH(dir === 'undo' ? undo(h()) : redo(h()));
    if (selected() !== null && !items().some((it) => it.id === selected())) setSelected(null);
    if (!state().pages.some((p) => p.from === page()) && state().pages[0]) setPage(state().pages[0]!.from);
  };

  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable]')) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        step('undo');
      } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
        e.preventDefault();
        step('redo');
      }
    };
    document.addEventListener('keydown', onKey);
    onCleanup(() => document.removeEventListener('keydown', onKey));
  });

  const chooseColor = (c: InkColor) => {
    setColor(c);
    const it = selectedItem();
    if (it && 'color' in it && it.color !== c) setItems(items().map((x) => (x.id === it.id ? ({ ...x, color: c } as Item) : x)));
  };

  const addDefault = () => {
    const t = tool();
    if (t === 'select') return;
    const base = defaultItem(t, id++, page(), items().filter((it) => it.page === page()).length);
    const item = 'color' in base && t !== 'highlight' ? ({ ...base, color: color() } as Item) : base;
    setItems([...items(), item]);
    setSelected(item.id);
  };

  // ---- Page operations (editor) ----
  const kept = () => state().pages;
  const pageOptions = () => (props.pageOps ? kept().map((p) => p.from) : props.pdf.sizes.map((_, i) => i));
  const movePage = (i: number, to: number) => {
    const next = [...kept()];
    const [p] = next.splice(i, 1);
    next.splice(to, 0, p!);
    setPages(next);
  };
  const turnPage = (i: number, by: number) => setPages(kept().map((p, k) => (k === i ? { ...p, rotate: (((p.rotate + by) % 360) + 360) % 360 } : p)));
  const dropPage = (i: number) => {
    const next = kept().filter((_, k) => k !== i);
    setPages(next);
    if (kept()[i]?.from === page() || !next.some((p) => p.from === page())) setPage(next[Math.min(i, next.length - 1)]?.from ?? 0);
  };

  const changed = () => items().length > 0 || (props.pageOps && JSON.stringify(kept()) !== JSON.stringify(all()));

  async function save() {
    clearResult();
    setError('');
    setBusy(true);
    try {
      const out = await runEdit<EditResult>({
        op: 'apply',
        bytes: props.pdf.bytes.slice(),
        items: items(),
        images: {},
        pages: props.pageOps ? kept() : undefined,
      });
      const name = editedName(props.pdf.name, props.tool);
      const keptItems = props.pageOps ? items().filter((it) => kept().some((p) => p.from === it.page)) : items();
      setResult({
        url: URL.createObjectURL(new Blob([out.bytes as BlobPart], { type: 'application/pdf' })),
        name,
        bytes: out.bytes.byteLength,
        pages: out.pages,
        marks: keptItems.length,
        missing: out.missing,
      });
    } catch (err) {
      setError(err instanceof Error && /at least one page/.test(err.message) ? 'Keep at least one page.' : 'The PDF could not be saved. It may be damaged, or too large for this device.');
    } finally {
      setBusy(false);
    }
  }

  const toolButton = 'm-0 min-h-11 cursor-pointer rounded border px-3 text-sm font-medium';

  return (
    <div class="space-y-5">
      <Show when={props.pdf.hasFormFields}>
        <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-muted">
          This PDF has fillable form fields. They stay fillable. Marks are drawn into the page itself, so anything typed into a field shows on top of a mark under it.
        </p>
      </Show>

      <div class="space-y-2">
        <p class="m-0 text-sm font-medium" id={`${props.tool}-tools`}>
          Tool
        </p>
        <div role="group" aria-labelledby={`${props.tool}-tools`} class="flex flex-wrap gap-2">
          <For each={TOOLS}>
            {(t) => (
              <button
                type="button"
                aria-pressed={tool() === t.value}
                onClick={() => setTool(t.value)}
                class={`${toolButton} ${tool() === t.value ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-transparent text-fg hover:border-accent'}`}
              >
                {t.label}
              </button>
            )}
          </For>
        </div>
        <p class="m-0 text-xs text-muted">{HINT[tool()]}</p>
      </div>

      <div class="flex flex-wrap items-end gap-4">
        <div class="space-y-1">
          <p class="m-0 text-sm font-medium">Colour</p>
          <SegmentedControl aria-label="Colour" options={COLORS} value={color()} onChange={chooseColor} />
        </div>
        <div>
          <label class="block text-sm font-medium" for={`${props.tool}-page`}>
            Page
          </label>
          <select
            id={`${props.tool}-page`}
            value={page()}
            onChange={(e) => {
              setPage(Number(e.currentTarget.value));
              setSelected(null);
            }}
            class="mt-1 box-border block min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg"
          >
            <For each={pageOptions()}>{(i) => <option value={i}>Page {i + 1}</option>}</For>
          </select>
        </div>
        <div class="flex flex-wrap gap-2">
          <GhostButton onClick={() => step('undo')} disabled={h().past.length === 0} title="Ctrl+Z">
            Undo
          </GhostButton>
          <GhostButton onClick={() => step('redo')} disabled={h().future.length === 0} title="Ctrl+Shift+Z">
            Redo
          </GhostButton>
        </div>
      </div>

      <PageSurface
        pdf={props.pdf}
        page={page()}
        items={items()}
        selected={selected()}
        tool={tool()}
        color={color()}
        nextId={() => id++}
        onSelect={setSelected}
        onChange={setItems}
      />

      <div class="flex flex-wrap items-center gap-3">
        <Show when={tool() !== 'select'}>
          <GhostButton onClick={addDefault}>{TOOLS.find((t) => t.value === tool())!.add}</GhostButton>
        </Show>
        <p class="m-0 text-xs text-muted" role="status">
          {items().length === 1 ? '1 mark' : `${items().length} marks`} on {pagesText(new Set(items().map((it) => it.page)).size)}
        </p>
      </div>

      <Show when={selectedItem()}>
        {(it) => (
          <ItemPanel
            item={it()}
            pageSize={props.pdf.sizes[it().page]!}
            onChange={(next, transient) => setItems(items().map((x) => (x.id === next.id ? next : x)), transient)}
            onRemove={() => {
              setItems(items().filter((x) => x.id !== it().id));
              setSelected(null);
            }}
          />
        )}
      </Show>

      <Show when={props.pageOps}>
        <section class="space-y-2" aria-labelledby={`${props.tool}-pages`}>
          <h2 id={`${props.tool}-pages`} class="m-0 text-base font-bold">
            Pages
          </h2>
          <p class="m-0 text-xs text-muted">
            {pagesText(kept().length)} in the saved file, of {pagesText(props.pdf.sizes.length)} in the original. Marks are placed on the page the right way up as it is now and turn with it.
          </p>
          <ol class="m-0 list-none space-y-2 p-0">
            <For each={kept()}>
              {(p, i) => (
                <li class="flex flex-wrap items-center gap-2 rounded border border-border bg-surface p-2">
                  <Thumb pdf={props.pdf} page={p.from} rotate={p.rotate} />
                  <span class="min-w-24 flex-1 text-sm text-fg">
                    Page {p.from + 1}
                    <Show when={p.rotate !== 0}>
                      <span class="block text-xs text-muted">Turned {p.rotate}°</span>
                    </Show>
                  </span>
                  <span class="flex flex-wrap gap-1">
                    <For
                      each={[
                        { label: '↺', name: 'Turn left', run: () => turnPage(i(), -90), off: false },
                        { label: '↻', name: 'Turn right', run: () => turnPage(i(), 90), off: false },
                        { label: '↑', name: 'Move up', run: () => movePage(i(), i() - 1), off: i() === 0 },
                        { label: '↓', name: 'Move down', run: () => movePage(i(), i() + 1), off: i() === kept().length - 1 },
                        { label: '✕', name: 'Delete', run: () => dropPage(i()), off: kept().length === 1 },
                      ]}
                    >
                      {(b) => (
                        <button
                          type="button"
                          aria-label={`${b.name} page ${p.from + 1}`}
                          title={b.name}
                          disabled={b.off}
                          onClick={b.run}
                          class="min-h-11 min-w-11 cursor-pointer rounded border border-border bg-bg text-sm text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {b.label}
                        </button>
                      )}
                    </For>
                  </span>
                </li>
              )}
            </For>
          </ol>
        </section>
      </Show>

      <Show when={error()}>
        <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>

      <Button onClick={() => void save()} disabled={busy() || !changed()}>
        {busy() ? 'Saving…' : props.saveLabel}
      </Button>

      <Show when={result()}>
        {(r) => (
          <div class="space-y-3">
            <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              Saved. {pagesText(r().pages)}, {r().marks === 0 ? '' : r().marks === 1 ? '1 mark drawn into the pages, ' : `${r().marks} marks drawn into the pages, `}{kb(r().bytes)}.
            </p>
            <Show when={r().missing.length > 0}>
              <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                The PDF’s built-in font cannot draw {r().missing.map((c) => `“${c}”`).join(' ')}, so {r().missing.length === 1 ? 'it was' : 'they were'} printed as “?”.
              </p>
            </Show>
            <a href={r().url} download={r().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
              Download {r().name}
            </a>
          </div>
        )}
      </Show>
    </div>
  );
}
