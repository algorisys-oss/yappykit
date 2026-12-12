import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ImagePicker } from '../../components/ImagePicker';
import { AudioFileInput, readAudioDuration } from '../../components/AudioEditTool';
import { Downloads, ENGINE_NOTE, StatusLine, UNSUPPORTED, engineError, useEngineSupported } from '../../components/VideoJobTool';
import { Preview } from '../previews/audio-to-video';
import { useSeo } from '../../lib/seo';
import { useHoldWorkWhile } from '../../lib/work-guard';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { averageColor } from '@core/color/average';
import { toHex } from '@core/color/palette';
import { runEngine } from '@core/video/ffmpeg';
import { outputName } from '@core/video/audio';
import { formatSeconds } from '@core/audio/format';
import { VIDEO_SHAPES, audioToVideoArgs, coverRect, type Fit, type VideoShape } from '@core/video/audio-to-video';
import copy from '../../catalogue/audio-to-video/copy';

/**
 * Audio to Video (English only; see src/catalogue).
 *
 * The frame is drawn here: the picture fitted to the chosen shape, on its own
 * average colour where it does not fill the frame. The engine then loops
 * that one still for the length of the audio. Nothing is uploaded.
 */
const FITS: { value: Fit; label: string }[] = [
  { value: 'contain', label: 'Whole picture' },
  { value: 'cover', label: 'Fill the frame' },
];

function drawFrame(canvas: HTMLCanvasElement, img: DecodedImage | null, w: number, h: number, fit: Fit, bg: string) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (!img) return;
  const r = coverRect(img.width, img.height, w, h, fit);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img.bitmap, r.x, r.y, r.width, r.height);
}

export default function Tool() {
  useSeo('audio-to-video', copy);
  const supported = useEngineSupported();
  const [audio, setAudio] = createSignal<{ file: File; duration: number } | null>(null);
  const [image, setImage] = createSignal<{ img: DecodedImage; bg: string } | null>(null);
  const [shape, setShape] = createSignal<VideoShape>('square');
  const [fit, setFit] = createSignal<Fit>('contain');
  const [busy, setBusy] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<{ url: string; name: string; bytes: number } | null>(null);
  let preview: HTMLCanvasElement | undefined;
  useHoldWorkWhile(busy);

  const clear = () => { const r = result(); if (r) URL.revokeObjectURL(r.url); setResult(null); setStatus(''); };
  onCleanup(() => { clear(); image()?.img.close(); });
  const size = () => VIDEO_SHAPES.find((s) => s.value === shape())!;

  async function pickAudio(f: File) {
    setError(''); clear();
    try {
      setAudio({ file: f, duration: await readAudioDuration(f) });
    } catch {
      setError('This audio file could not be read. Try an MP3, M4A, WAV or OGG file.');
    }
  }

  async function pickImage(f: File) {
    setError(''); clear();
    try {
      const img = await decodeImage(f);
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img.bitmap, 0, 0, 64, 64);
      const avg = averageColor(ctx.getImageData(0, 0, 64, 64));
      image()?.img.close();
      setImage({ img, bg: avg ? toHex(avg) : '#000000' });
    } catch {
      setError('This picture could not be read. Try a JPEG, PNG, WebP or HEIC image.');
    }
  }

  createEffect(() => {
    const s = size(), im = image(), f = fit();
    if (!preview) return;
    const scale = 360 / Math.max(s.width, s.height);
    drawFrame(preview, im?.img ?? null, Math.round(s.width * scale), Math.round(s.height * scale), f, im?.bg ?? '#000000');
  });

  async function make() {
    const a = audio(), im = image();
    if (!a || !im) return;
    clear(); setError(''); setBusy(true); setProgress(0);
    setStatus(ENGINE_NOTE);
    try {
      const s = size();
      const frame = document.createElement('canvas');
      drawFrame(frame, im.img, s.width, s.height, fit(), im.bg);
      const png = await new Promise<Blob | null>((r) => frame.toBlob(r, 'image/png'));
      frame.width = frame.height = 0;
      if (!png) throw new Error('the picture could not be drawn');
      const [out] = await runEngine({
        files: [new File([png], 'cover.png', { type: 'image/png' }), a.file],
        build: (inputs) => audioToVideoArgs({ image: inputs[0]!.name, audio: inputs[1]!.name, duration: a.duration }),
        duration: a.duration,
        onReady: () => setStatus(`Making a ${formatSeconds(a.duration)} video…`),
        onProgress: setProgress,
      });
      if (!out) throw new Error('it wrote no video');
      const blob = new Blob([out.bytes as BlobPart], { type: 'video/mp4' });
      const name = outputName(a.file.name, '', 'mp4');
      setResult({ url: URL.createObjectURL(blob), name, bytes: blob.size });
      setStatus(`Done: ${s.width} × ${s.height}, ${formatSeconds(a.duration)}, H.264 video with AAC audio.`);
    } catch (e) {
      setStatus('');
      setError(engineError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="audio-to-video" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="rounded border border-dashed border-border bg-surface p-4">
              <AudioFileInput id="atv-audio" label="Your audio" onFiles={(f) => void pickAudio(f[0]!)} disabled={busy()} />
              <Show when={audio()}>{(a) => <p class="mb-0 mt-2 text-xs text-muted">{a().file.name}, {formatSeconds(a().duration)}</p>}</Show>
            </div>
            <ImagePicker id="atv-image" label="Your picture" onFile={(f) => void pickImage(f)} hint="A cover, a photo or a logo." />
          </div>
          <div class="flex flex-wrap gap-6">
            <div>
              <span class="mb-2 block text-sm font-medium">Shape</span>
              <SegmentedControl aria-label="Shape" options={VIDEO_SHAPES.map((s) => ({ value: s.value, label: s.label }))} value={shape()} onChange={(v: string) => { setShape(v as VideoShape); clear(); }} />
            </div>
            <div>
              <span class="mb-2 block text-sm font-medium">Picture</span>
              <SegmentedControl aria-label="Picture" options={FITS} value={fit()} onChange={(v: string) => { setFit(v as Fit); clear(); }} />
            </div>
          </div>
          <div>
            <canvas ref={preview} role="img" aria-label="Preview of the video frame" class="block h-auto max-w-full rounded border border-border" />
            <p class="mt-2 text-xs text-muted">{image() ? 'Where the picture does not fill the frame, the background is its average colour.' : 'Pick a picture to see the frame.'}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <Button onClick={() => void make()} disabled={busy() || !audio() || !image()}>{busy() ? 'Working…' : 'Make video'}</Button>
            <Show when={!audio() || !image()}><span class="text-sm text-muted">Pick an audio file and a picture.</span></Show>
          </div>
          <StatusLine status={status()} error={error()} progress={progress()} busy={busy()} />
          <Show when={result()}>
            {(r) => (
              <div class="space-y-3">
                <video src={r().url} controls class="block max-h-96 max-w-full rounded border border-border" aria-label="The new video" />
                <Downloads files={[{ url: r().url, name: r().name, label: 'MP4', bytes: r().bytes }]} />
              </div>
            )}
          </Show>
        </div>
      </Show>
      <ToolContent route="audio-to-video" copy={copy} />
    </main>
  );
}
