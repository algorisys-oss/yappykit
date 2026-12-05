import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import VideoJobTool, { field, type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-resize';
import { buildResizeArgs, pictureSize, resizeTo, type ResizeTarget } from '@core/video/resize';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/video-resize/copy';

/**
 * Resize Video (English only; see src/catalogue).
 *
 * The visitor picks the size they want the video to be, by its common name,
 * and core/video/resize works out the exact even dimensions. It only ever
 * makes a video smaller, and says so rather than offering an upscale.
 */

type Pick = '1080' | '720' | '480' | 'half' | 'width';
const PICKS: { value: Pick; label: string }[] = [
  { value: '1080', label: '1080p' },
  { value: '720', label: '720p' },
  { value: '480', label: '480p' },
  { value: 'half', label: 'Half size' },
  { value: 'width', label: 'A width' },
];

export default function Tool() {
  const [pick, setPick] = createSignal<Pick>('720');
  const [width, setWidth] = createSignal('640');
  const target = (): ResizeTarget =>
    pick() === 'half' ? { kind: 'half' } : pick() === 'width' ? { kind: 'width', width: Number(width()) } : { kind: 'p', lines: Number(pick()) };
  const src = (s: VideoSource) => pictureSize(s.info.video!);
  const out = (s: VideoSource) => resizeTo(src(s), target());

  return (
    <VideoJobTool
      tool="video-resize"
      copy={copy}
      preview={Preview}
      id="video-resize"
      choice={() => `${pick()}:${width()}`}
      onSource={(s) => {
        // Start on the first named size that really makes this video smaller.
        const first = PICKS.find((p) => p.value !== 'width' && resizeTo(src(s), p.value === 'half' ? { kind: 'half' } : { kind: 'p', lines: Number(p.value) }));
        setPick(first?.value ?? 'half');
      }}
      options={(s) => (
        <div class="space-y-3">
          <div>
            <p class="mb-2 text-sm font-medium">Make it</p>
            <SegmentedControl aria-label="Make it" options={PICKS} value={pick()} onChange={setPick} />
          </div>
          <Show when={pick() === 'width'}>
            <div>
              <label class="mb-1 block text-sm font-medium" for="video-resize-width">
                Width in pixels
              </label>
              <input
                id="video-resize-width"
                type="number"
                inputmode="numeric"
                min="2"
                step="2"
                value={width()}
                onInput={(e) => setWidth(e.currentTarget.value)}
                class={`${field} box-border w-32`}
              />
            </div>
          </Show>
          <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
            {src(s).width} × {src(s).height}
            <Show when={out(s)} fallback={<span class="text-muted"> stays as it is</span>}>
              {(o) => (
                <>
                  {' '}→ <strong>{o().width} × {o().height}</strong>
                </>
              )}
            </Show>
          </p>
        </div>
      )}
      action={(s) => ({
        label: 'Resize video',
        blocked: out(s)
          ? undefined
          : `This video is ${src(s).width} × ${src(s).height}, which is not larger than that. Resizing here only makes a video smaller, because enlarging adds pixels but no detail.`,
      })}
      job={(s) => {
        const size = out(s)!;
        return {
          duration: s.info.durationSec ?? undefined,
          build: (inputs) => buildResizeArgs({ input: inputs[0]!.name, output: 'out-video.mp4', size, hasAudio: s.info.audio.length > 0 }),
          finish: (outs) => ({
            show: 'video',
            note: `Resized to ${size.width} × ${size.height} and saved as H.264 in an MP4.`,
            files: [{ blob: new Blob([outs[0]!.bytes as BlobPart], { type: 'video/mp4' }), name: outputName(s.name, `-${size.width}x${size.height}`, 'mp4'), label: 'MP4' }],
          }),
        };
      }}
    />
  );
}
