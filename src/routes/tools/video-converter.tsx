import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-converter';
import { buildConvertArgs, explainConvert, planConvert, type ConvertTarget } from '@core/video/convert';
import { codecName, containerLabel } from '@core/video/probe';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/video-converter/copy';

/**
 * Video Converter (English only; see src/catalogue).
 *
 * The plan is shown before the work, from the probed codecs: a copy that takes
 * seconds and loses nothing, or a re-encode that takes as long as the engine
 * needs. See core/video/convert for why WebM out is VP8 and Vorbis.
 */

const TARGETS: { value: ConvertTarget; label: string }[] = [
  { value: 'mp4', label: 'MP4' },
  { value: 'webm', label: 'WebM' },
];

function before(s: VideoSource, target: ConvertTarget): string {
  const plan = planConvert(s.info, target);
  const v = codecName(s.info.video!.codec);
  const a = s.info.audio[0] ? codecName(s.info.audio[0].codec) : null;
  const into = target === 'mp4' ? 'MP4' : 'WebM';
  if (plan.video === 'copy' && plan.audio !== 'encode') {
    return `${into} can hold this ${v}${a ? ` and ${a}` : ''} as it is, so the streams are copied: lossless, and done in seconds.`;
  }
  if (plan.video === 'copy') return `The ${v} picture is copied as it is; only the ${a} sound is re-encoded, which is quick.`;
  return `${into} cannot hold ${v} as it is, so the picture is re-encoded${target === 'webm' ? ' to VP8' : ' to H.264'}. That takes a while: roughly as long as the video plays, longer for large frames.`;
}

export default function Tool() {
  const [target, setTarget] = createSignal<ConvertTarget>('mp4');
  const sameAlready = (s: VideoSource) => {
    const plan = planConvert(s.info, target());
    const label = containerLabel(s.info.format, s.name);
    return plan.video === 'copy' && plan.audio !== 'encode' && label === (target() === 'mp4' ? 'MP4' : 'WebM');
  };

  return (
    <VideoJobTool
      tool="video-converter"
      copy={copy}
      preview={Preview}
      id="video-converter"
      choice={target}
      onSource={(s) => setTarget(containerLabel(s.info.format, s.name) === 'MP4' ? 'webm' : 'mp4')}
      options={(s) => (
        <div class="space-y-3">
          <div>
            <p class="mb-2 text-sm font-medium">Convert to</p>
            <SegmentedControl aria-label="Convert to" options={TARGETS} value={target()} onChange={setTarget} />
          </div>
          <p class="rounded border border-border bg-surface p-3 text-sm text-muted">
            This file: {containerLabel(s.info.format, s.name)}, {codecName(s.info.video!.codec)}
            {s.info.audio[0] ? ` with ${codecName(s.info.audio[0].codec)} sound` : ', no sound'}. {before(s, target())}
          </p>
        </div>
      )}
      action={(s) => ({
        label: `Convert to ${target() === 'mp4' ? 'MP4' : 'WebM'}`,
        blocked: sameAlready(s) ? `This file is already ${target() === 'mp4' ? 'an MP4' : 'a WebM'} that plays as it is.` : undefined,
      })}
      job={(s) => {
        const plan = planConvert(s.info, target());
        const out = `out-video.${plan.ext}`;
        return {
          duration: s.info.durationSec ?? undefined,
          build: (inputs) => buildConvertArgs(plan, s.info, inputs[0]!.name, out),
          finish: (outs) => ({
            show: 'video',
            note: explainConvert(plan, plan.target),
            files: [{ blob: new Blob([outs[0]!.bytes as BlobPart], { type: plan.mime }), name: outputName(s.name, '', plan.ext), label: plan.target === 'mp4' ? 'MP4' : 'WebM' }],
          }),
        };
      }}
    />
  );
}
