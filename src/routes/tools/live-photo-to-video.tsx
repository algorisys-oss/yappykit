import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/live-photo-to-video';
import { outputName } from '@core/video/audio';
import { MOTIONS, liveBlocked, livePhotoMp4Args, outputSeconds, type Motion } from '@core/video/live-photo';
import copy from '../../catalogue/live-photo-to-video/copy';

/**
 * Live Photo to Video (English only; see src/catalogue).
 *
 * The MOV half of a Live Photo is usually HEVC, which most browsers and many
 * apps will not play; the engine re-encodes it as H.264 MP4, optionally
 * looped or bounced.
 */
export default function Tool() {
  const [motion, setMotion] = createSignal<Motion>('once');
  return (
    <VideoJobTool
      tool="live-photo-to-video"
      copy={copy}
      preview={Preview}
      id="live-video"
      choice={motion}
      options={() => (
        <div>
          <p class="mb-2 text-sm font-medium">Motion</p>
          <SegmentedControl aria-label="Motion" options={MOTIONS} value={motion()} onChange={(v: string) => setMotion(v as Motion)} />
          <p class="mt-2 mb-0 text-xs text-muted">Bounce plays forward then backward, without sound.</p>
        </div>
      )}
      action={(s: VideoSource) => ({ label: 'Make MP4', blocked: liveBlocked(s.info.durationSec, !!s.info.video) })}
      job={(s) => {
        const m = motion();
        const secs = outputSeconds(s.info.durationSec!, m);
        return {
          duration: secs,
          build: (inputs) => livePhotoMp4Args(inputs[0]!.name, m),
          finish: (outs) => {
            const out = outs.find((o) => o.name === 'out-live.mp4');
            if (!out) throw new Error('it wrote no video');
            const sound = m !== 'bounce' && s.info.audio.length ? ' with its sound' : '';
            return {
              show: 'video',
              note: `${secs.toFixed(1)} s of H.264 MP4${sound}, which plays on phones, computers and in chat apps.`,
              files: [{ blob: new Blob([out.bytes as BlobPart], { type: 'video/mp4' }), name: outputName(s.name, m === 'once' ? '' : `-${m}`, 'mp4'), label: 'MP4' }],
            };
          },
        };
      }}
    />
  );
}
