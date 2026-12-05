import { createSignal, For, Show } from 'solid-js';
import { GhostButton } from '../../components/DesignControls';
import VideoJobTool, { field, type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-crop';
import { useI18n } from '../../i18n/runtime';
import { buildCropArgs, cropPixels } from '@core/video/crop';
import { displaySize } from '@core/video/probe';
import { rectFromDrag, isDegenerate, type Point, type Rect } from '@core/redact/regions';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/video-crop/copy';

/**
 * Crop Video (English only; see src/catalogue).
 *
 * The region is dragged on a paused frame, which the visitor can move along
 * the clip, and kept as fractions of the picture; the pixel fields show the
 * same region and edit it exactly. Shapes for a destination (vertical,
 * square) are Reframe Video's job, linked from here.
 */

const WHOLE: Rect = { x: 0, y: 0, w: 1, h: 1 };
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function Tool() {
  const { path } = useI18n();
  const [region, setRegion] = createSignal<Rect>(WHOLE);
  const [drag, setDrag] = createSignal<Rect | null>(null);
  const [at, setAt] = createSignal(0);
  let start: Point | null = null;
  let video: HTMLVideoElement | undefined;

  const frame = (s: VideoSource) => displaySize(s.info.video!);
  const px = (s: VideoSource) => cropPixels(frame(s), region());
  const isWhole = (s: VideoSource) => {
    const p = px(s);
    const f = frame(s);
    return p.x === 0 && p.y === 0 && p.w >= f.width - 1 && p.h >= f.height - 1;
  };

  const toFraction = (e: PointerEvent): Point => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: clamp01((e.clientX - r.left) / r.width), y: clamp01((e.clientY - r.top) / r.height) };
  };

  /** A pixel field changed: the half pixel keeps floor-to-even from losing the value typed. */
  function setPixel(s: VideoSource, key: 'x' | 'y' | 'w' | 'h', value: string) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return;
    const f = frame(s);
    const size = key === 'x' || key === 'w' ? f.width : f.height;
    const p = px(s);
    const next = { x: p.x / f.width, y: p.y / f.height, w: p.w / f.width, h: p.h / f.height };
    next[key] = clamp01((n + 0.5) / size);
    if (next.x + next.w > 1) key === 'x' ? (next.w = 1 - next.x) : (next.x = Math.max(0, 1 - next.w));
    if (next.y + next.h > 1) key === 'y' ? (next.h = 1 - next.y) : (next.y = Math.max(0, 1 - next.h));
    setRegion(next);
  }

  const shown = () => drag() ?? region();

  return (
    <VideoJobTool
      tool="video-crop"
      copy={copy}
      preview={Preview}
      id="video-crop"
      choice={() => JSON.stringify(region())}
      onSource={() => {
        setRegion(WHOLE);
        setAt(0);
      }}
      stage={(s) => (
        <div class="space-y-2">
          <div class="flex justify-center rounded border border-border bg-surface">
            {/* overflow-hidden keeps the selection's dimming shadow on the picture, not the page. */}
            <div class="relative inline-block overflow-hidden">
              <video ref={video} src={s.url} muted playsinline preload="auto" class="block max-h-96 max-w-full" />
              <div
                class="absolute inset-0 cursor-crosshair"
                style={{ 'touch-action': 'none' }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start = toFraction(e);
                }}
                onPointerMove={(e) => {
                  if (start) setDrag(rectFromDrag(start, toFraction(e)));
                }}
                onPointerUp={(e) => {
                  if (!start) return;
                  const r = rectFromDrag(start, toFraction(e));
                  // A click without a drag keeps the region there was.
                  if (!isDegenerate(r)) setRegion(r);
                  start = null;
                  setDrag(null);
                }}
              >
                <div
                  aria-hidden="true"
                  class="pointer-events-none absolute box-border border-2 border-dashed border-accent"
                  style={{
                    left: `${shown().x * 100}%`,
                    top: `${shown().y * 100}%`,
                    width: `${shown().w * 100}%`,
                    height: `${shown().h * 100}%`,
                    'box-shadow': '0 0 0 9999px color-mix(in srgb, var(--zen-color-background) 55%, transparent)',
                  }}
                />
              </div>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <label class="text-sm font-medium" for="video-crop-at">
              Frame
            </label>
            <input
              id="video-crop-at"
              type="range"
              min="0"
              max={s.info.durationSec ?? 0}
              step="0.1"
              value={at()}
              onInput={(e) => {
                const t = Number(e.currentTarget.value);
                setAt(t);
                if (video) video.currentTime = t;
              }}
              class="min-w-0 flex-1 accent-[var(--zen-color-primary)]"
            />
            <span class="w-14 text-right font-mono text-xs text-muted">{at().toFixed(1)} s</span>
          </div>
          <p class="text-xs text-muted">Drag on the picture to choose what to keep.</p>
        </div>
      )}
      options={(s) => (
        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <For each={[['x', 'Left'], ['y', 'Top'], ['w', 'Width'], ['h', 'Height']] as const}>
              {([key, label]) => (
                <div>
                  <label class="mb-1 block text-sm font-medium" for={`video-crop-${key}`}>
                    {label}
                  </label>
                  <input
                    id={`video-crop-${key}`}
                    type="number"
                    inputmode="numeric"
                    min="0"
                    step="2"
                    value={px(s)[key]}
                    // Committed on change or Enter, not per keystroke: the field
                    // shows the even value, which would fight a half-typed number.
                    onChange={(e) => setPixel(s, key, e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setPixel(s, key, e.currentTarget.value);
                    }}
                    class={`${field} box-border w-full`}
                  />
                </div>
              )}
            </For>
          </div>
          <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
            {frame(s).width} × {frame(s).height} → <strong>{px(s).w} × {px(s).h}</strong>
            <span class="text-muted"> (pixel counts are kept even, which H.264 needs)</span>
          </p>
          <div class="flex flex-wrap items-center gap-3">
            <Show when={!isWhole(s)}>
              <GhostButton onClick={() => setRegion(WHOLE)}>Select the whole frame</GhostButton>
            </Show>
            <p class="text-sm text-muted">
              Want a shape, such as vertical for Reels or square? <a href={path('video-reframe')} class="text-accent underline">Resize a video for Reels, TikTok and Shorts</a> does that.
            </p>
          </div>
        </div>
      )}
      action={(s) => ({
        label: 'Crop video',
        blocked: isWhole(s) ? 'Drag on the picture, or type a size, to choose the part to keep.' : undefined,
      })}
      job={(s) => {
        const rect = px(s);
        return {
          duration: s.info.durationSec ?? undefined,
          build: (inputs) => buildCropArgs({ input: inputs[0]!.name, output: 'out-video.mp4', rect, hasAudio: s.info.audio.length > 0 }),
          finish: (outs) => ({
            show: 'video',
            note: `Cropped to ${rect.w} × ${rect.h}, starting ${rect.x} px from the left and ${rect.y} px from the top, and saved as H.264 in an MP4.`,
            files: [{ blob: new Blob([outs[0]!.bytes as BlobPart], { type: 'video/mp4' }), name: outputName(s.name, '-cropped', 'mp4'), label: 'MP4' }],
          }),
        };
      }}
    />
  );
}
