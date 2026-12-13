import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import { SelectField } from '../../components/DesignControls';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/live-photo-to-gif';
import { outputName } from '@core/video/audio';
import { GIF_MOTIONS, GIF_WIDTHS, liveBlocked, livePhotoGifArgs, outputSeconds, type Motion } from '@core/video/live-photo';
import copy from '../../catalogue/live-photo-to-gif/copy';

type WidthId = (typeof GIF_WIDTHS)[number]['value'];

/**
 * Live Photo to GIF (English only; see src/catalogue).
 *
 * The engine reads the MOV half of a Live Photo, so HEVC is no obstacle, and
 * makes one palette for the whole clip so the colours hold steady.
 */
export default function Tool() {
  const [motion, setMotion] = createSignal<Motion>('once');
  const [width, setWidth] = createSignal<WidthId>('web');
  const px = () => GIF_WIDTHS.find((w) => w.value === width())!.width;
  return (
    <VideoJobTool
      tool="live-photo-to-gif"
      copy={copy}
      preview={Preview}
      id="live-gif"
      choice={() => `${motion()}-${width()}`}
      options={() => (
        <div class="flex flex-wrap items-end gap-6">
          <div>
            <p class="mb-2 text-sm font-medium">Motion</p>
            <SegmentedControl aria-label="Motion" options={GIF_MOTIONS} value={motion()} onChange={(v: string) => setMotion(v as Motion)} />
          </div>
          <div class="min-w-56">
            <SelectField id="live-gif-width" label="Size" value={width()} options={GIF_WIDTHS.map((w) => ({ value: w.value, label: `${w.label}, ${w.width} px wide` }))} onChange={(v) => setWidth(v as WidthId)} />
          </div>
        </div>
      )}
      action={(s: VideoSource) => ({ label: 'Make GIF', blocked: liveBlocked(s.info.durationSec, !!s.info.video) })}
      job={(s) => {
        const m = motion(), w = px();
        const secs = outputSeconds(s.info.durationSec!, m);
        return {
          duration: secs,
          build: (inputs) => livePhotoGifArgs(inputs[0]!.name, m, w),
          finish: (outs) => {
            const out = outs.find((o) => o.name === 'out-live.gif');
            if (!out) throw new Error('it wrote no GIF');
            return {
              show: 'image',
              note: `${secs.toFixed(1)} s at 12 frames a second, ${w} px wide, looping forever. GIFs have no sound.`,
              files: [{ blob: new Blob([out.bytes as BlobPart], { type: 'image/gif' }), name: outputName(s.name, '', 'gif'), label: 'GIF' }],
            };
          },
        };
      }}
    />
  );
}
