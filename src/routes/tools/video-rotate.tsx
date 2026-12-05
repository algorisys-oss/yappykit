import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import { CheckField } from '../../components/DesignControls';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-rotate';
import { buildRotateArgs, canRotateLosslessly, isNoChange, previewTransform, rotatedSize, type RotateChoice, type Turn } from '@core/video/rotate';
import { displaySize } from '@core/video/probe';
import { containerFor, outputName } from '@core/video/audio';
import copy from '../../catalogue/video-rotate/copy';

/**
 * Rotate & Flip Video (English only; see src/catalogue).
 *
 * The preview turns the playing video with CSS, from the same choice the
 * filters are built from (core/video/rotate `previewTransform`), so what is
 * shown is what is written. When the file can be turned losslessly the visitor
 * chooses between that and a re-encode, with the trade said plainly.
 */

const TURNS: { value: `${Turn}`; label: string }[] = [
  { value: '0', label: 'No turn' },
  { value: '90', label: '90° clockwise' },
  { value: '180', label: '180°' },
  { value: '270', label: '90° counterclockwise' },
];

type Way = 'lossless' | 'encode';
const WAYS: { value: Way; label: string }[] = [
  { value: 'lossless', label: 'Change the rotation flag' },
  { value: 'encode', label: 'Turn the pixels' },
];

export default function Tool() {
  const [turn, setTurn] = createSignal<Turn>(90);
  const [flipH, setFlipH] = createSignal(false);
  const [flipV, setFlipV] = createSignal(false);
  const [way, setWay] = createSignal<Way>('lossless');
  const choice = (): RotateChoice => ({ turn: turn(), flipH: flipH(), flipV: flipV() });
  const lossless = (s: VideoSource) => way() === 'lossless' && canRotateLosslessly(s.name, choice());
  const outSize = (s: VideoSource) => rotatedSize(displaySize(s.info.video!), turn());

  return (
    <VideoJobTool
      tool="video-rotate"
      copy={copy}
      preview={Preview}
      id="video-rotate"
      choice={() => [turn(), flipH(), flipV(), way()].join()}
      stage={(s) => {
        const shown = displaySize(s.info.video!);
        // A quarter turn swaps the sides; shrink so the turned picture still fits the box.
        const fit = Math.min(shown.width, shown.height) / Math.max(shown.width, shown.height);
        return (
          <div class="flex h-72 items-center justify-center overflow-hidden rounded border border-border bg-surface">
            <video
              src={s.url}
              controls
              muted
              class="max-h-full max-w-full transition-transform"
              style={{ transform: turn() % 180 ? `${previewTransform(choice())} scale(${fit})` : previewTransform(choice()) }}
            />
          </div>
        );
      }}
      options={(s) => (
        <div class="space-y-4">
          <div>
            <p class="mb-2 text-sm font-medium">Turn</p>
            <SegmentedControl aria-label="Turn" options={TURNS} value={`${turn()}`} onChange={(v) => setTurn(Number(v) as Turn)} />
          </div>
          <div class="flex flex-wrap gap-x-6">
            <CheckField id="video-rotate-flip-h" label="Flip left to right" checked={flipH()} onChange={setFlipH} />
            <CheckField id="video-rotate-flip-v" label="Flip top to bottom" checked={flipV()} onChange={setFlipV} />
          </div>
          <Show
            when={canRotateLosslessly(s.name, choice())}
            fallback={
              <p class="rounded border border-border bg-surface p-3 text-sm text-muted">
                {flipH() || flipV()
                  ? 'A mirror cannot be written as a flag, so the picture is re-encoded to H.264 in an MP4.'
                  : /\.(mp4|m4v|mov)$/i.test(s.name)
                    ? 'Choose a turn or a flip.'
                    : 'WebM and MKV files have no rotation flag that browsers read, so the picture is re-encoded to H.264 in an MP4.'}
              </p>
            }
          >
            <div class="space-y-2">
              <SegmentedControl aria-label="How to rotate" options={WAYS} value={way()} onChange={setWay} />
              <p class="rounded border border-border bg-surface p-3 text-sm text-muted">
                {way() === 'lossless'
                  ? 'Copies the video untouched and changes only the flag that tells players which way up to show it. Lossless and done in seconds. Browsers, phones and most players obey it; a few older players and editors ignore it and show the picture as stored.'
                  : 'Re-encodes the picture turned, so it plays the right way up everywhere. Takes about as long as the video plays.'}
              </p>
            </div>
          </Show>
        </div>
      )}
      action={() => ({
        label: 'Rotate video',
        blocked: isNoChange(choice()) ? 'This choice leaves the video as it is. Pick a turn or a flip.' : undefined,
      })}
      job={(s) => {
        const keep = lossless(s);
        const container = keep ? containerFor(s.name) : { ext: 'mp4', mime: 'video/mp4' };
        const out = `out-video.${container.ext}`;
        const size = outSize(s);
        return {
          duration: s.info.durationSec ?? undefined,
          build: (inputs) =>
            buildRotateArgs({
              way: keep ? 'lossless' : 'encode',
              choice: choice(),
              sourceRotation: s.info.video!.rotation,
              hasAudio: s.info.audio.length > 0,
              input: inputs[0]!.name,
              output: out,
            }),
          finish: (outs) => ({
            show: 'video',
            note: keep
              ? `Changed the rotation flag; the video was copied, not re-encoded. It now plays at ${size.width} × ${size.height}.`
              : `Re-encoded to H.264 with the picture turned. It is now ${size.width} × ${size.height}.`,
            files: [{ blob: new Blob([outs[0]!.bytes as BlobPart], { type: container.mime }), name: outputName(s.name, '-rotated', container.ext), label: container.ext.toUpperCase() }],
          }),
        };
      }}
    />
  );
}
