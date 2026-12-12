import { createEffect, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { FilePicker } from '../../components/VideoJobTool';
import { RangeField, SelectField, download, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/video-to-ascii';
import { useSeo } from '../../lib/seo';
import { detectCapabilities } from '@core/capability';
import { CHARSETS, gridSize, toAscii, type CharsetId } from '@core/image/ascii/ascii';
import { ASCII_STYLES, asciiCanvasSize, type AsciiStyle } from '@core/video/ascii-video';
import { recordingFormats } from '@core/media/recorder/formats';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/video-to-ascii/copy';

/**
 * Video to ASCII Art (English only; see src/catalogue).
 *
 * The browser plays the video; on every frame it is drawn tiny (one pixel a
 * character, at most 160 x 90) and turned into text, which is then drawn on a
 * canvas. That work is bounded, so it runs on the main thread. Recording
 * captures the canvas with MediaRecorder; the sound is not recorded, and the
 * page says so.
 */
const TARGET_WIDTH = 960;
const CHAR_WIDTH = 0.6;
const FONT = 'ui-monospace, Menlo, Consolas, "Liberation Mono", monospace';

export default function Tool() {
  useSeo('video-to-ascii', copy);
  const canRecord = detectCapabilities().mediaRecorder && typeof HTMLCanvasElement.prototype.captureStream === 'function';
  const [url, setUrl] = createSignal('');
  const [name, setName] = createSignal('');
  const [error, setError] = createSignal('');
  const [cols, setCols] = createSignal(100);
  const [charset, setCharset] = createSignal<CharsetId>('classic');
  const [style, setStyle] = createSignal<AsciiStyle>('terminal');
  const [recording, setRecording] = createSignal(false);
  const [saved, setSaved] = createSignal('');
  const [text, setText] = createSignal('');
  const { copied, copy: copyText } = useCopy();
  let video: HTMLVideoElement | undefined;
  let stage: HTMLCanvasElement | undefined;
  const sample = document.createElement('canvas');
  let raf = 0;
  let recorder: MediaRecorder | null = null;

  onCleanup(() => { cancelAnimationFrame(raf); recorder?.stop(); if (url()) URL.revokeObjectURL(url()); });

  function pick(f: File) {
    setError(''); setSaved('');
    if (url()) URL.revokeObjectURL(url());
    setName(f.name);
    setUrl(URL.createObjectURL(f));
  }

  /** One frame: video, drawn one pixel a character, to text, to the stage canvas. */
  function render() {
    if (!video || !stage || !video.videoWidth) return;
    const g = gridSize(video.videoWidth, video.videoHeight, cols());
    sample.width = g.cols;
    sample.height = g.rows;
    const sctx = sample.getContext('2d', { willReadFrequently: true })!;
    sctx.drawImage(video, 0, 0, g.cols, g.rows);
    const st = ASCII_STYLES.find((s) => s.value === style())!;
    const art = toAscii(sctx.getImageData(0, 0, g.cols, g.rows), { charset: charset(), invert: st.invert });
    setText(art);
    const size = asciiCanvasSize(g.cols, g.rows, TARGET_WIDTH, CHAR_WIDTH);
    if (stage.width !== size.width || stage.height !== size.height) { stage.width = size.width; stage.height = size.height; }
    const ctx = stage.getContext('2d')!;
    ctx.fillStyle = st.background;
    ctx.fillRect(0, 0, size.width, size.height);
    ctx.fillStyle = st.ink;
    ctx.font = `${size.fontPx}px ${FONT}`;
    ctx.textBaseline = 'top';
    // Stretch each line to the grid width, so a font a little wider or narrower than 0.6 still fills the frame.
    const lineWidth = g.cols * size.fontPx * CHAR_WIDTH;
    art.split('\n').forEach((line, i) => {
      if (line) ctx.fillText(line.padEnd(g.cols), 0, i * size.fontPx, lineWidth);
    });
  }

  function loop() {
    render();
    if (video && !video.paused && !video.ended) raf = requestAnimationFrame(loop);
  }

  createEffect(on([cols, charset, style], () => render(), { defer: true }));
  onMount(() => setText(''));

  function record() {
    if (!video || !stage) return;
    const fmt = recordingFormats('video', (m) => MediaRecorder.isTypeSupported(m))[0];
    const stream = stage.captureStream(30);
    const chunks: Blob[] = [];
    recorder = fmt ? new MediaRecorder(stream, { mimeType: fmt.mimeType }) : new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      setRecording(false);
      const type = recorder?.mimeType || fmt?.mimeType || 'video/webm';
      const ext = type.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type });
      const file = outputName(name(), '-ascii', ext);
      download(blob, file, type);
      setSaved(`Saved ${file}. The ASCII video has no sound.`);
      recorder = null;
    };
    setSaved('');
    setRecording(true);
    video.currentTime = 0;
    video.muted = true;
    void video.play();
    recorder.start(1000);
  }

  function stopRecording() {
    video?.pause();
    recorder?.stop();
  }

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="video-to-ascii" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <FilePicker id="ascii-video-file" label="Your video" accept="video/*" onFiles={(f) => pick(f[0]!)} disabled={recording()} />
        <Show when={error()}>
          <p role="alert" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">{error()}</p>
        </Show>
        <Show when={url()}>
          <div class="grid gap-6 md:grid-cols-[16rem_1fr]">
            <div class="space-y-4">
              <video
                ref={video}
                src={url()}
                controls
                playsinline
                aria-label="The original video"
                class="block w-full rounded border border-border"
                // Seek a hair in: some browsers report loadeddata before the first frame can be drawn; seeked renders once it can.
                onLoadedData={(e) => { e.currentTarget.currentTime = Math.min(0.05, e.currentTarget.duration / 2 || 0); }}
                onSeeked={render}
                onPlay={loop}
                onEnded={() => { if (recording()) recorder?.stop(); }}
                onError={() => setError('This browser cannot play this video. Try an MP4 (H.264) or WebM file, or convert it with the Video Converter first.')}
              />
              <RangeField id="ascii-cols" label="Characters across" value={cols()} min={40} max={160} step={10} onChange={setCols} />
              <SelectField id="ascii-charset" label="Characters" value={charset()} options={(Object.keys(CHARSETS) as CharsetId[]).map((k) => ({ value: k, label: CHARSETS[k].label }))} onChange={setCharset} />
              <div>
                <span class="mb-2 block text-sm font-medium">Look</span>
                <SegmentedControl aria-label="Look" options={ASCII_STYLES.map((s) => ({ value: s.value, label: s.label }))} value={style()} onChange={(v: string) => setStyle(v as AsciiStyle)} />
              </div>
            </div>
            <div class="space-y-3">
              <canvas ref={stage} role="img" aria-label="The video as ASCII art" class="block h-auto w-full rounded border border-border" />
              <div class="flex flex-wrap gap-2">
                <Show when={canRecord} fallback={<p class="m-0 text-sm text-muted">This browser cannot record a canvas, so the ASCII video cannot be saved here. You can still copy or save single frames.</p>}>
                  <Show when={!recording()} fallback={<Button onClick={stopRecording}>Stop and save</Button>}>
                    <Button onClick={record}>Record ASCII video</Button>
                  </Show>
                </Show>
                <Button variant="outline" disabled={!text().trim()} onClick={() => void copyText('frame', text())}>{copied() === 'frame' ? 'Copied' : 'Copy this frame as text'}</Button>
                <Button variant="outline" disabled={!text().trim()} onClick={() => stage?.toBlob((b) => b && download(b, outputName(name(), '-ascii-frame', 'png'), 'image/png'), 'image/png')}>Save this frame as PNG</Button>
              </div>
              <Show when={recording()}><p role="status" class="m-0 text-sm text-fg">Recording from the start of the video… It stops by itself at the end.</p></Show>
              <Show when={saved()}><p role="status" class="m-0 text-sm text-fg">{saved()}</p></Show>
              <p class="m-0 text-xs text-muted">Recording plays the video in real time, silently, and saves what you see. The sound is not included.</p>
            </div>
          </div>
        </Show>
      </div>
      <ToolContent route="video-to-ascii" copy={copy} />
    </main>
  );
}
