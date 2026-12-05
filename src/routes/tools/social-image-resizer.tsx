import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField } from '../../components/DesignControls';
import { ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, useImageSources, useJob, type Output } from '../../components/ImageGeometryShell';
import { formatLabel, paintPreview, renderInBackground } from '../../components/SocialCanvasTool';
import { Preview } from '../previews/social-image-resizer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { FORMATS, type Format } from '@core/social/image/sizes';
import { backgroundOps, type Focus, type Scene } from '@core/social/image/layout';
import copy from '../../catalogue/social-image-resizer/copy';

/**
 * Social Image Resizer (English only; see src/catalogue).
 *
 * One photo, every platform size at once. The visitor marks the part that
 * matters once, and each crop is centred on it as far as that crop's edges
 * allow, so a face stays in a wide banner and a tall story alike. The small
 * previews are painted from the same scenes the worker paints at full size.
 */

type Mode = 'cover' | 'blur' | 'color';
const START = new Set(['og', 'instagram-square', 'instagram-story', 'linkedin-post', 'x-post']);
const STEP = 0.02;

export default function SocialImageResizer() {
  useSeo('social-image-resizer', copy);
  const job = useJob();
  const [focus, setFocus] = createSignal<Focus>({ x: 0.5, y: 0.5 });
  const input = useImageSources({
    multiple: false,
    onChange: () => {
      job.reset();
      setFocus({ x: 0.5, y: 0.5 });
    },
  });
  const [picked, setPicked] = createSignal<Set<string>>(new Set(START));
  const [mode, setMode] = createSignal<Mode>('cover');
  const [color, setColor] = createSignal('#ffffff');
  const source = () => input.sources()[0] ?? null;
  const chosen = createMemo(() => FORMATS.filter((f) => picked().has(f.id)));

  const sceneFor = (f: Format): Scene | null => {
    const s = source();
    if (!s) return null;
    const bg = {
      kind: 'photo' as const,
      image: 0,
      iw: s.image.width,
      ih: s.image.height,
      fit: mode() === 'cover' ? ('cover' as const) : ('contain' as const),
      focus: focus(),
      behind: mode() === 'color' ? ('color' as const) : ('blur' as const),
      color: color(),
    };
    // The colour goes first in every mode: JPEG has no transparency, so a PNG's clear parts would turn black.
    return { width: f.width, height: f.height, ops: [{ op: 'fill', color: color() }, ...backgroundOps(bg, f.width, f.height)], truncated: false };
  };

  const toggle = (id: string, on: boolean) => {
    job.reset();
    const next = new Set(picked());
    if (on) next.add(id);
    else next.delete(id);
    setPicked(next);
  };

  function setFrom(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    job.reset();
    setFocus({ x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) });
  }

  function onKey(e: KeyboardEvent) {
    const m: Record<string, [number, number]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
    const d = m[e.key];
    if (!d) return;
    e.preventDefault();
    job.reset();
    const f = focus();
    setFocus({ x: Math.min(1, Math.max(0, f.x + d[0])), y: Math.min(1, Math.max(0, f.y + d[1])) });
  }

  const stem = () => (source()?.name ?? '').replace(/\.[^.]+$/, '') || 'photo';
  const largest = () => chosen().reduce<Format | null>((a, f) => (!a || f.width * f.height > a.width * a.height ? f : a), null);

  function run() {
    const s = source();
    const list = chosen();
    if (!s || list.length === 0) return;
    void job.run(async (signal) => {
      const jobs = list.map((f) => ({ scene: sceneFor(f)!, type: 'image/jpeg' as const, maxBytes: f.maxBytes }));
      const { results } = await renderInBackground(jobs, [s.image.bitmap], signal);
      return results.map((r, i): Output => {
        const f = list[i]!;
        return {
          blob: r.blob,
          url: URL.createObjectURL(r.blob),
          name: `${stem()}-${f.id}-${f.width}x${f.height}.jpg`,
          bytes: r.blob.size,
          width: f.width,
          height: f.height,
          type: r.blob.type,
        };
      });
    }, `${stem()}-social-sizes.zip`);
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="social-image-resizer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="social-image-resizer-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>
        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-bold">Sizes to make</legend>
          <div class="grid grid-cols-[minmax(0,1fr)] gap-x-4 sm:grid-cols-2">
            <For each={FORMATS}>
              {(f) => (
                <CheckField
                  id={`social-image-resizer-${f.id}`}
                  label={`${formatLabel(f)}, ${f.width} × ${f.height}`}
                  checked={picked().has(f.id)}
                  onChange={(on) => toggle(f.id, on)}
                />
              )}
            </For>
          </div>
        </fieldset>

        <Pills
          label="How the photo fills each size"
          options={[
            { value: 'cover', label: 'Crop to fill' },
            { value: 'blur', label: 'Whole photo on a blurred copy' },
            { value: 'color', label: 'Whole photo on a colour' },
          ]}
          value={mode()}
          onChange={(v) => {
            job.reset();
            setMode(v);
          }}
        />
        <Show when={mode() !== 'blur'}>
          <ColorField
            id="social-image-resizer-color"
            label={mode() === 'color' ? 'Colour around the photo' : 'Colour behind clear parts of a PNG'}
            value={color()}
            onChange={(v) => {
              job.reset();
              setColor(v);
            }}
          />
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <Show when={mode() === 'cover'}>
                <div>
                  <p class="mb-2 text-xs text-muted">
                    Click the part of the photo that must stay in every crop, such as a face. On a keyboard, select the photo and use the arrow keys.
                  </p>
                  <div
                    tabIndex={0}
                    role="group"
                    aria-label="Focus point. Arrow keys move it."
                    onPointerDown={(e) => {
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      setFrom(e);
                    }}
                    onPointerMove={(e) => {
                      if (e.buttons) setFrom(e);
                    }}
                    onKeyDown={onKey}
                    class="relative mx-auto w-full max-w-md cursor-crosshair touch-none select-none overflow-hidden rounded border border-border bg-surface outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <img src={s().url} alt={s().name} class="pointer-events-none block w-full" draggable={false} />
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute h-6 w-6 rounded-full border-2 border-accent bg-accent-soft"
                      style={{ left: `${focus().x * 100}%`, top: `${focus().y * 100}%`, transform: 'translate(-50%, -50%)' }}
                    />
                  </div>
                </div>
              </Show>

              <Show when={chosen().length > 0}>
                <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
                  <For each={chosen()}>
                    {(f) => <Thumb format={f} scene={sceneFor(f)} image={s().image.bitmap} />}
                  </For>
                </ul>
              </Show>

              <PlanNote>
                {chosen().length === 0
                  ? 'Tick at least one size.'
                  : `${chosen().length} JPEG ${chosen().length === 1 ? 'picture' : 'pictures'}${chosen().length > 1 ? ' in one ZIP' : ''}. Where a platform states a file limit, each one is made to fit under it.`}
                {largest() && (s().image.width < largest()!.width || s().image.height < largest()!.height) && mode() === 'cover'
                  ? ` Your photo is ${s().image.width} × ${s().image.height}, smaller than ${largest()!.width} × ${largest()!.height}, so the larger sizes are enlarged and will look soft.`
                  : ''}
              </PlanNote>

              <Button onClick={run} disabled={job.busy() || chosen().length === 0}>
                {job.busy() ? 'Making…' : 'Make the images'}
              </Button>
            </>
          )}
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>
        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} zip={job.zip()} />
        </Show>
      </div>
      <ToolContent route="social-image-resizer" copy={copy} />
    </main>
  );
}

/** One size, drawn small from the same scene the download uses. */
function Thumb(props: { format: Format; scene: Scene | null; image: ImageBitmap }) {
  let canvas!: HTMLCanvasElement;
  createEffect(() => {
    const sc = props.scene;
    if (!sc || !canvas) return;
    paintPreview(canvas, sc, [props.image], Math.min(1, 320 / Math.max(sc.width, sc.height)));
  });
  return (
    <li class="min-w-0 space-y-1">
      <div class="flex h-32 items-center justify-center rounded border border-border bg-surface p-1">
        <canvas ref={canvas} class="block max-h-full max-w-full" role="img" aria-label={`${formatLabel(props.format)} preview`} />
      </div>
      <p class="m-0 break-words text-xs text-muted">
        {formatLabel(props.format)}, {props.format.width} × {props.format.height}
      </p>
    </li>
  );
}
