import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../lib/zen';
import { CheckField, ColorField, ControlGroup, FieldLabel, GhostButton, RangeField, download } from './DesignControls';
import { ImagePicker, blobOf, usePageDrop } from './ImagePicker';
import { ErrorNote, Pills, kb } from './ImageGeometryShell';
import { usePasteImages } from '../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { checkSource } from '@core/image/geometry/plan';
import { runOnce, workerOrNull } from '@core/workers/once';
import { FORMATS, formatById, imageName, keepInside, type Format, type Zone } from '@core/social/image/sizes';
import {
  buildScene, canvasMeasures, clampFocus, coverSource,
  type Background, type Design, type FontFamily, type Focus, type Scene,
} from '@core/social/image/layout';
import { paintScene, renderScenes, type Ctx2D, type RenderJob, type RenderResult, type Scratch } from '@core/social/image/paint';

/**
 * The social image composer the platform pages are presets of (Open Graph,
 * Instagram, LinkedIn, X, YouTube): a background, a title that sizes itself to
 * fit, an optional logo, and a live preview with the platform's safe areas
 * drawn over it. The overlay is page UI in theme colours and is never part of
 * the file. The picture's own colours are the visitor's choice, not theme
 * tokens, so a download looks the same whatever theme the page is in.
 *
 * Layout happens once, here, into a scene (core/social/image/layout). The
 * preview paints that scene small on this page; the download paints the same
 * scene at full size in a worker, so a 2560 × 1440 banner does not stall the
 * page and cannot differ from what was shown.
 */

/* Rendering, shared with the resizer and profile picture pages. */

const pageScratch: Scratch<CanvasImageSource> = (w, h) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  return { canvas, ctx: ctx as unknown as Ctx2D<CanvasImageSource> };
};

/** Paint a scene into a page canvas at `scale`, for a preview. */
export function paintPreview(canvas: HTMLCanvasElement, scene: Scene, images: readonly CanvasImageSource[], scale: number) {
  const w = Math.max(1, Math.round(scene.width * scale));
  const h = Math.max(1, Math.round(scene.height * scale));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  paintScene(ctx as unknown as Ctx2D<CanvasImageSource>, scene, images, w / scene.width, pageScratch);
}

/**
 * Full-size pictures, in a worker when the browser has OffscreenCanvas and on
 * this page otherwise. The worker gets copies of the bitmaps, because
 * transferring the originals would leave the preview nothing to draw.
 */
export async function renderInBackground(jobs: RenderJob[], images: readonly ImageBitmap[], signal?: AbortSignal): Promise<RenderResult> {
  const make =
    typeof OffscreenCanvas === 'undefined'
      ? null
      : workerOrNull(() => new Worker(new URL('../core/social/image/render.worker.ts', import.meta.url), { type: 'module' }));
  if (!make) {
    return renderScenes<CanvasImageSource>(
      { images: [...images], jobs },
      (w, h) => {
        const { canvas, ctx } = pageScratch(w, h);
        const c = canvas as HTMLCanvasElement;
        return {
          ctx,
          toBlob: (type, quality) => blobOf(c, type, quality),
          release: () => {
            c.width = 0;
            c.height = 0;
          },
        };
      },
      pageScratch,
    );
  }
  const copies = await Promise.all(images.map((b) => createImageBitmap(b)));
  return runOnce(make, { images: copies, jobs }, { transfer: copies, signal });
}

/** Decode a picked file, with the same size cap and wording as the image tools. */
export async function readPicture(file: File): Promise<DecodedImage> {
  let image: DecodedImage;
  try {
    image = await decodeImage(file);
  } catch {
    throw new Error(`${file.name || 'That file'} could not be read as a picture. It may be damaged, or a format this browser cannot open.`);
  }
  const tooBig = checkSource(image.width, image.height);
  if (tooBig) {
    image.close();
    throw new Error(tooBig);
  }
  return image;
}

export const formatLabel = (f: Format) => `${f.platform} ${f.label.toLowerCase()}`;
export const mb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

/* Guides drawn over a preview. */

const ZONE_STYLE: Record<Zone['kind'], { dash: string; fill: string; name: string }> = {
  keep: { dash: '', fill: 'none', name: 'Solid line' },
  crop: { dash: '12 8', fill: 'none', name: 'Dashed line' },
  covered: { dash: '', fill: 'var(--zen-color-primary)', name: 'Shaded' },
};

export function GuideOverlay(props: { format: Format }) {
  return (
    <svg
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${props.format.width} ${props.format.height}`}
      preserveAspectRatio="none"
    >
      <For each={props.format.zones}>
        {(z) => {
          const s = ZONE_STYLE[z.kind];
          const common = {
            fill: s.fill,
            'fill-opacity': z.kind === 'covered' ? 0.35 : undefined,
            stroke: 'var(--zen-color-primary)',
            'stroke-width': 3,
            'stroke-dasharray': s.dash || undefined,
            'vector-effect': 'non-scaling-stroke',
          } as const;
          return z.shape === 'circle' ? (
            <ellipse cx={z.x + z.w / 2} cy={z.y + z.h / 2} rx={z.w / 2} ry={z.h / 2} {...common} />
          ) : (
            <rect x={z.x} y={z.y} width={z.w} height={z.h} {...common} />
          );
        }}
      </For>
    </svg>
  );
}

export function GuideLegend(props: { format: Format }) {
  return (
    <Show when={props.format.zones.length > 0}>
      <ul class="m-0 list-none space-y-1 p-0 text-xs text-muted">
        <For each={props.format.zones}>
          {(z) => (
            <li>
              <span class="font-medium text-fg">{ZONE_STYLE[z.kind].name}:</span> {z.label}
              {z.approximate ? ' (approximate)' : ''}.
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}

/* The composer. */

interface Preset {
  id: string;
  label: string;
  background: Background;
  ink: string;
}

/** Starting looks. These are colours of the picture, not of the page, so they ignore the theme. */
const PRESETS: readonly Preset[] = [
  { id: 'ocean', label: 'Ocean', background: { kind: 'gradient', from: '#0f4c81', to: '#2a9d8f', angle: 135 }, ink: '#ffffff' },
  { id: 'ink', label: 'Ink', background: { kind: 'solid', color: '#111827' }, ink: '#ffffff' },
  { id: 'paper', label: 'Paper', background: { kind: 'solid', color: '#f8f5ef' }, ink: '#1f2937' },
  { id: 'sunset', label: 'Sunset', background: { kind: 'gradient', from: '#ff7e5f', to: '#feb47b', angle: 135 }, ink: '#2b1200' },
  { id: 'forest', label: 'Forest', background: { kind: 'solid', color: '#1b4332' }, ink: '#f1faee' },
  { id: 'violet', label: 'Violet', background: { kind: 'gradient', from: '#4c1d95', to: '#db2777', angle: 135 }, ink: '#ffffff' },
];

const swatch = (bg: Background) =>
  bg.kind === 'solid' ? bg.color : bg.kind === 'gradient' ? `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` : '';

/** Long enough for any headline, short enough that fitting it on every keystroke stays instant. */
const MAX_TITLE = 200;
const MAX_SUBTITLE = 300;
/** The tallest the preview is drawn, so a story still fits on a laptop screen. */
const PREVIEW_MAX_H = 560;

type BgKind = 'solid' | 'gradient' | 'photo';

export default function SocialCanvasTool(props: { id: string; formats: readonly string[]; titlePlaceholder?: string }) {
  const formats = props.formats.map(formatById);
  const [formatId, setFormatId] = createSignal(formats[0]!.id);
  const format = () => formatById(formatId());

  const [title, setTitle] = createSignal('');
  const [subtitle, setSubtitle] = createSignal('');
  const [bgKind, setBgKind] = createSignal<BgKind>('gradient');
  const [solid, setSolid] = createSignal('#111827');
  const [from, setFrom] = createSignal('#0f4c81');
  const [to, setTo] = createSignal('#2a9d8f');
  const [angle, setAngle] = createSignal(135);
  const [photo, setPhoto] = createSignal<DecodedImage | null>(null);
  const [fit, setFit] = createSignal<'cover' | 'contain'>('cover');
  const [focus, setFocus] = createSignal<Focus>({ x: 0.5, y: 0.5 });
  const [behind, setBehind] = createSignal<'blur' | 'color'>('blur');
  const [dim, setDim] = createSignal(0);
  const [ink, setInk] = createSignal('#ffffff');
  const [font, setFont] = createSignal<FontFamily>('sans');
  const [align, setAlign] = createSignal<Design['align']>('left');
  const [valign, setValign] = createSignal<Design['valign']>('middle');
  const [logo, setLogo] = createSignal<DecodedImage | null>(null);
  const [guides, setGuides] = createSignal(true);
  const [error, setError] = createSignal('');
  const [status, setStatus] = createSignal('');
  const [saving, setSaving] = createSignal(false);
  const [boxW, setBoxW] = createSignal(640);

  onCleanup(() => {
    photo()?.close();
    logo()?.close();
  });

  function applyPreset(p: Preset) {
    setInk(p.ink);
    if (p.background.kind === 'solid') {
      setBgKind('solid');
      setSolid(p.background.color);
    } else if (p.background.kind === 'gradient') {
      setBgKind('gradient');
      setFrom(p.background.from);
      setTo(p.background.to);
      setAngle(p.background.angle);
    }
  }

  async function takePhoto(file: File) {
    setError('');
    try {
      const img = await readPicture(file);
      photo()?.close();
      setPhoto(img);
      setFocus({ x: 0.5, y: 0.5 });
      setBgKind('photo');
      // A photo is busy; a light veil of shade is what keeps white text readable on most of them.
      if (dim() === 0) setDim(30);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function takeLogo(file: File) {
    setError('');
    try {
      const img = await readPicture(file);
      logo()?.close();
      setLogo(img);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  usePasteImages((files) => void takePhoto(files[0]!));
  const over = usePageDrop((files) => void takePhoto(files[0]!));

  /** The bitmaps the scene refers to by index, in the order they are numbered. */
  const sources = createMemo(() => {
    const list: ImageBitmap[] = [];
    const p = bgKind() === 'photo' ? photo() : null;
    const l = logo();
    const photoIndex = p ? list.push(p.bitmap) - 1 : -1;
    const logoIndex = l ? list.push(l.bitmap) - 1 : -1;
    return { list, photoIndex, logoIndex };
  });

  const background = (): Background => {
    const p = photo();
    const s = sources();
    if (bgKind() === 'photo' && p && s.photoIndex >= 0) {
      return { kind: 'photo', image: s.photoIndex, iw: p.width, ih: p.height, fit: fit(), focus: focus(), behind: behind(), color: solid() };
    }
    if (bgKind() === 'gradient') return { kind: 'gradient', from: from(), to: to(), angle: angle() };
    return { kind: 'solid', color: solid() };
  };

  const measureCtx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');

  const scene = createMemo<Scene | null>(() => {
    if (!measureCtx) return null;
    const f = format();
    const l = logo();
    const s = sources();
    return buildScene(
      {
        width: f.width,
        height: f.height,
        keep: keepInside(f),
        background: background(),
        dim: bgKind() === 'photo' && photo() ? dim() / 100 : 0,
        title: title(),
        subtitle: subtitle(),
        ink: ink(),
        font: font(),
        align: align(),
        valign: valign(),
        logo: l && s.logoIndex >= 0 ? { image: s.logoIndex, iw: l.width, ih: l.height } : null,
      },
      canvasMeasures(measureCtx, font()),
    );
  });

  let box!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  onMount(() => {
    const ro = new ResizeObserver(() => setBoxW(box.clientWidth));
    ro.observe(box);
    onCleanup(() => ro.disconnect());
  });

  /** The preview's width on screen, in CSS pixels. */
  const shownW = () => {
    const f = format();
    return Math.max(1, Math.min(boxW(), (PREVIEW_MAX_H * f.width) / f.height));
  };

  createEffect(() => {
    const sc = scene();
    if (!sc || !canvas) return;
    const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
    const scale = Math.min(1, (shownW() * dpr) / sc.width);
    paintPreview(canvas, sc, sources().list, scale);
  });

  /* Moving a cropped photo inside the frame. */
  const movable = () => bgKind() === 'photo' && !!photo() && fit() === 'cover';
  let drag: { x: number; y: number; focus: Focus } | null = null;

  function moveBy(dxShown: number, dyShown: number, start: Focus) {
    const p = photo();
    if (!p) return;
    const f = format();
    const k = f.width / shownW();
    const s = coverSource(p.width, p.height, f.width, f.height, start);
    // Dragging the photo right shows more of its left, so the focus moves the other way.
    const next = { x: start.x - (dxShown * k * (s.w / f.width)) / p.width, y: start.y - (dyShown * k * (s.h / f.height)) / p.height };
    setFocus(clampFocus(p.width, p.height, f.width, f.height, next));
  }

  function onKey(e: KeyboardEvent) {
    if (!movable()) return;
    const step = e.shiftKey ? 40 : 8;
    const m: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const d = m[e.key];
    if (!d) return;
    e.preventDefault();
    moveBy(d[0], d[1], focus());
  }

  async function save(type: 'image/png' | 'image/jpeg') {
    const sc = scene();
    if (!sc) return;
    const f = format();
    setSaving(true);
    setError('');
    setStatus('');
    try {
      const { results } = await renderInBackground([{ scene: sc, type, maxBytes: type === 'image/jpeg' ? f.maxBytes : undefined }], sources().list);
      const r = results[0]!;
      const name = imageName(title(), f, type === 'image/png' ? 'png' : 'jpg');
      download(r.blob, name);
      let note = `Saved ${name} (${kb(r.blob.size)}).`;
      if (f.maxBytes && r.blob.size > f.maxBytes) {
        note +=
          type === 'image/png'
            ? ` That is over ${f.platform}'s ${mb(f.maxBytes)} limit. Download the JPEG instead, which is made to fit.`
            : ` Even at the lowest quality tried it is over ${f.platform}'s ${mb(f.maxBytes)} limit. A simpler background will be smaller.`;
      }
      setStatus(note);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'The picture could not be made in this browser.');
    } finally {
      setSaving(false);
    }
  }

  const area = 'box-border block w-full resize-y rounded border border-border bg-bg p-2 text-sm text-fg';
  const id = (s: string) => `${props.id}-${s}`;

  return (
    <div class="space-y-6">
      <Show when={formats.length > 1}>
        <Pills
          label="Where it goes"
          options={formats.map((f) => ({ value: f.id, label: `${formats.every((x) => x.platform === f.platform) ? f.label : formatLabel(f)}, ${f.width} × ${f.height}` }))}
          value={formatId()}
          onChange={(v) => {
            setFormatId(v);
            setStatus('');
          }}
        />
      </Show>

      <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel for={id('title')} hint={`${title().length} / ${MAX_TITLE}`}>Title</FieldLabel>
          <textarea
            id={id('title')}
            rows={2}
            maxLength={MAX_TITLE}
            value={title()}
            placeholder={props.titlePlaceholder ?? 'Your headline'}
            onInput={(e) => setTitle(e.currentTarget.value)}
            class={area}
          />
        </div>
        <div>
          <FieldLabel for={id('subtitle')} hint="Optional">Subtitle</FieldLabel>
          <textarea id={id('subtitle')} rows={2} maxLength={MAX_SUBTITLE} value={subtitle()} onInput={(e) => setSubtitle(e.currentTarget.value)} class={area} />
        </div>
      </div>

      <div class="space-y-3">
        <p class="m-0 text-sm text-fg" role="status">
          <strong>
            {format().width} × {format().height}
          </strong>{' '}
          pixels, {formatLabel(format())}
          {format().maxBytes ? `. ${format().platform} accepts files up to ${mb(format().maxBytes!)} (as of 2026)` : ''}.
        </p>
        <div ref={box} class="min-w-0">
          <div
            class="relative max-w-full overflow-hidden rounded border border-border outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
            classList={{ 'cursor-move touch-none select-none': movable() }}
            style={{ width: `${shownW()}px`, 'aspect-ratio': `${format().width} / ${format().height}` }}
            tabIndex={movable() ? 0 : -1}
            role="group"
            aria-label={movable() ? 'Preview. Drag the photo, or use the arrow keys, to choose what stays in the frame.' : 'Preview of the picture'}
            onPointerDown={(e) => {
              if (!movable()) return;
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              drag = { x: e.clientX, y: e.clientY, focus: focus() };
            }}
            onPointerMove={(e) => {
              if (drag) moveBy(e.clientX - drag.x, e.clientY - drag.y, drag.focus);
            }}
            onPointerUp={() => (drag = null)}
            onPointerCancel={() => (drag = null)}
            onKeyDown={onKey}
          >
            <canvas ref={canvas} class="block h-full w-full" />
            <Show when={guides()}>
              <GuideOverlay format={format()} />
            </Show>
          </div>
        </div>
        <Show when={format().zones.length > 0}>
          <CheckField id={id('guides')} label="Show the platform's crop and safe areas (never saved in the file)" checked={guides()} onChange={setGuides} />
          <Show when={guides()}>
            <GuideLegend format={format()} />
          </Show>
        </Show>
        <Show when={scene()?.truncated}>
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
            The text is too long to fit even at the smallest readable size, so its end is cut off with "…". Shorten it to show all of it.
          </p>
        </Show>
        <Show when={movable()}>
          <p class="m-0 text-xs text-muted">Drag the photo to choose which part stays in the frame. On a keyboard, select the preview and use the arrow keys.</p>
        </Show>
      </div>

      <div class="flex flex-wrap gap-2">
        <Button onClick={() => void save('image/png')} disabled={saving()}>
          {saving() ? 'Saving…' : 'Download PNG'}
        </Button>
        <GhostButton onClick={() => void save('image/jpeg')} disabled={saving()}>
          {format().maxBytes ? `Download JPEG (under ${mb(format().maxBytes!)})` : 'Download JPEG'}
        </GhostButton>
      </div>
      <Show when={status()}>
        <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">{status()}</p>
      </Show>
      <Show when={error()}>
        <ErrorNote>{error()}</ErrorNote>
      </Show>

      <div class="grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2">
        <ControlGroup legend="Background">
          <div>
            <p class="mb-2 text-sm font-medium">Start from a look</p>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Start from a look">
              <For each={PRESETS}>
                {(p) => (
                  <button
                    type="button"
                    onClick={() => applyPreset(p)}
                    title={p.label}
                    aria-label={p.label}
                    class="h-11 w-11 cursor-pointer rounded border border-border p-0"
                    style={{ background: swatch(p.background) }}
                  />
                )}
              </For>
            </div>
          </div>
          <Pills
            label="Background"
            options={[
              { value: 'solid', label: 'Colour' },
              { value: 'gradient', label: 'Gradient' },
              { value: 'photo', label: 'Photo' },
            ]}
            value={bgKind()}
            onChange={(v: BgKind) => setBgKind(v)}
          />
          <Show when={bgKind() === 'solid'}>
            <ColorField id={id('solid')} label="Background colour" value={solid()} onChange={setSolid} />
          </Show>
          <Show when={bgKind() === 'gradient'}>
            <ColorField id={id('from')} label="Gradient from" value={from()} onChange={setFrom} />
            <ColorField id={id('to')} label="Gradient to" value={to()} onChange={setTo} />
            <RangeField id={id('angle')} label="Gradient direction" value={angle()} min={0} max={360} step={15} unit="°" onChange={setAngle} />
          </Show>
          <Show when={bgKind() === 'photo'}>
            <ImagePicker
              id={id('photo')}
              label="Background photo"
              over={over()}
              onFile={(f) => void takePhoto(f)}
              hint="Or drop or paste one. It stays on this device and is never uploaded."
            />
            <Show when={photo()}>
              {(p) => (
                <>
                  <p class="m-0 text-xs text-muted">
                    Photo: {p().width} × {p().height} pixels.
                    {p().width < format().width || p().height < format().height
                      ? ' Smaller than the picture, so it is enlarged and will look a little soft.'
                      : ''}
                  </p>
                  <Pills
                    label="Photo fit"
                    options={[
                      { value: 'cover', label: 'Fill the frame (crops the edges)' },
                      { value: 'contain', label: 'Show the whole photo' },
                    ]}
                    value={fit()}
                    onChange={setFit}
                  />
                  <Show when={fit() === 'contain'}>
                    <Pills
                      label="Around the photo"
                      options={[
                        { value: 'blur', label: 'Blurred copy of the photo' },
                        { value: 'color', label: 'A colour' },
                      ]}
                      value={behind()}
                      onChange={setBehind}
                    />
                    <Show when={behind() === 'color'}>
                      <ColorField id={id('behind')} label="Colour around the photo" value={solid()} onChange={setSolid} />
                    </Show>
                  </Show>
                  <RangeField id={id('dim')} label="Darken the photo" value={dim()} min={0} max={80} step={5} unit="%" onChange={setDim} />
                </>
              )}
            </Show>
          </Show>
        </ControlGroup>

        <ControlGroup legend="Text">
          <ColorField id={id('ink')} label="Text colour" value={ink()} onChange={setInk} />
          <Pills
            label="Font"
            options={[
              { value: 'sans', label: 'Sans serif' },
              { value: 'serif', label: 'Serif' },
              { value: 'mono', label: 'Monospace' },
            ]}
            value={font()}
            onChange={setFont}
          />
          <Pills
            label="Line up text"
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Centre' },
              { value: 'right', label: 'Right' },
            ]}
            value={align()}
            onChange={setAlign}
          />
          <Pills
            label="Place text"
            options={[
              { value: 'top', label: 'Top' },
              { value: 'middle', label: 'Middle' },
              { value: 'bottom', label: 'Bottom' },
            ]}
            value={valign()}
            onChange={setValign}
          />
          <ImagePicker id={id('logo')} label="Logo or picture (optional)" onFile={(f) => void takeLogo(f)} hint="Shown above the title. A PNG with a clear background looks best." />
          <Show when={logo()}>
            <GhostButton
              onClick={() => {
                logo()?.close();
                setLogo(null);
              }}
            >
              Remove the logo
            </GhostButton>
          </Show>
        </ControlGroup>
      </div>
    </div>
  );
}

/** Every format, for the all-platforms page. */
export const ALL_FORMATS = FORMATS.map((f) => f.id);
