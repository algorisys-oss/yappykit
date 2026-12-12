import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import { SelectField } from '../../components/DesignControls';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/movie-barcode';
import { outputName } from '@core/video/audio';
import { BARCODE_SIZES, SAMPLE_HEIGHT, barcodeArgs, stripToRgba, type BarcodeMode, type BarcodeSize } from '@core/video/barcode';
import copy from '../../catalogue/movie-barcode/copy';

/**
 * Movie Barcode Generator (English only; see src/catalogue).
 *
 * The engine decodes the whole video once and keeps one thin column per
 * output pixel; this page lays the columns side by side and stretches them to
 * the size chosen. Decoding is the slow part, so the note says so.
 */
const MODES: { value: BarcodeMode; label: string }[] = [
  { value: 'frames', label: 'Squeezed frames' },
  { value: 'stripes', label: 'Flat stripes' },
];

async function compose(bytes: Uint8Array, mode: BarcodeMode, w: number, h: number): Promise<Blob> {
  const strip = stripToRgba(bytes, mode === 'frames' ? SAMPLE_HEIGHT : 1);
  if (strip.width === 0) throw new Error('no frames came out of this video');
  const src = document.createElement('canvas');
  src.width = strip.width;
  src.height = strip.height;
  src.getContext('2d')!.putImageData(new ImageData(strip.data as Uint8ClampedArray<ArrayBuffer>, strip.width, strip.height), 0, 0);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  // Columns stay crisp across; squeezed frames are smoothed as they stretch down.
  ctx.imageSmoothingEnabled = mode === 'frames';
  ctx.drawImage(src, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'));
  src.width = src.height = out.width = out.height = 0;
  if (!blob) throw new Error('the image could not be saved');
  return blob;
}

export default function Tool() {
  const [size, setSize] = createSignal<BarcodeSize>('wallpaper');
  const [mode, setMode] = createSignal<BarcodeMode>('frames');
  const dims = () => BARCODE_SIZES.find((s) => s.value === size())!;

  return (
    <VideoJobTool
      tool="movie-barcode"
      copy={copy}
      preview={Preview}
      id="movie-barcode"
      choice={() => `${size()}-${mode()}`}
      options={() => (
        <div class="flex flex-wrap gap-6">
          <div class="min-w-64">
            <SelectField id="movie-barcode-size" label="Size" value={size()} options={BARCODE_SIZES.map((s) => ({ value: s.value, label: `${s.label}, ${s.width} × ${s.height}` }))} onChange={(v) => setSize(v as BarcodeSize)} />
          </div>
          <div>
            <p class="mb-2 text-sm font-medium">Style</p>
            <SegmentedControl aria-label="Style" options={MODES} value={mode()} onChange={(v: string) => setMode(v as BarcodeMode)} />
          </div>
          <p class="m-0 text-xs text-muted">Every frame of the video is decoded on this device. A short clip takes seconds; a feature film can take many minutes, so leave the tab open.</p>
        </div>
      )}
      action={(s: VideoSource) => ({
        label: 'Make barcode',
        blocked: !s.info.video ? 'This file has no video picture.' : s.info.durationSec && s.info.durationSec > 0 ? undefined : 'The engine could not read how long this video is, so it cannot spread the columns across it.',
      })}
      job={(s) => {
        const d = dims(), m = mode(), dur = s.info.durationSec!;
        return {
          duration: dur,
          build: (inputs) => barcodeArgs({ input: inputs[0]!.name, duration: dur, columns: d.width, mode: m }),
          finish: async (outs) => {
            const strip = outs.find((o) => o.name === 'out-strip.rgb');
            if (!strip) throw new Error('it wrote no frames');
            const blob = await compose(strip.bytes, m, d.width, d.height);
            const cols = Math.floor(strip.bytes.length / ((m === 'frames' ? SAMPLE_HEIGHT : 1) * 3));
            const step = dur / Math.max(1, cols);
            const every = step < 1 ? `${Math.max(1, Math.round(step * 1000))} ms` : `${step.toFixed(1)} s`;
            const frames = s.info.video?.fps ? Math.round(dur * s.info.video.fps) : null;
            const repeats = frames !== null && frames < cols ? ` This video has only about ${frames} frames, so each one fills several columns.` : '';
            return {
              show: 'image',
              note: `${cols} moments, one every ${every}, in a ${d.width} × ${d.height} PNG. The start of the video is on the left.${repeats}`,
              files: [{ blob, name: outputName(s.name, '-barcode', 'png'), label: 'barcode PNG' }],
            };
          },
        };
      }}
    />
  );
}
