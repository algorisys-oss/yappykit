import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, GhostButton } from '../../components/DesignControls';
import { blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/webcam-photo';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { classifyMediaError, mediaSupport } from '@core/media/diagnose';
import { COUNTDOWNS, cameraProblem, nextCamera, photoName } from '@core/image/webcam/shot';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/webcam-photo/copy';

type Format = 'jpg' | 'png';

/**
 * Webcam Photo (English only; see src/catalogue). There is no camera
 * capability in core/capability, so, like the QR scanner and the camera test,
 * the page checks getUserMedia itself before offering the button, and names
 * the cause of any failure. The stream goes to a <video> on this page and
 * nowhere else; every track is stopped on Stop and when the page is left.
 */
export default function Tool() {
  useSeo('webcam-photo', copy);
  const [problem, setProblem] = createSignal('');
  const [blocked, setBlocked] = createSignal(false);
  const [live, setLive] = createSignal(false);
  const [starting, setStarting] = createSignal(false);
  const [cameras, setCameras] = createSignal<string[]>([]);
  const [cameraId, setCameraId] = createSignal<string | null>(null);
  const [mirror, setMirror] = createSignal(true);
  const [delay, setDelay] = createSignal<string>('3');
  const [format, setFormat] = createSignal<Format>('jpg');
  const [count, setCount] = createSignal(0);
  const [photo, setPhoto] = createSignal<{ url: string; name: string; bytes: number; w: number; h: number } | null>(null);
  let video: HTMLVideoElement | undefined;
  let stream: MediaStream | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;

  onMount(() => {
    const support = mediaSupport();
    if (support !== 'ok') {
      setBlocked(true);
      setProblem(cameraProblem(support));
    }
  });

  function stop() {
    cancelCountdown();
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    if (video) video.srcObject = null;
    setLive(false);
  }

  const dropPhoto = () => {
    const p = photo();
    if (p) URL.revokeObjectURL(p.url);
    setPhoto(null);
  };
  onCleanup(() => {
    stop();
    dropPhoto();
  });

  async function start(id: string | null = cameraId()) {
    stop();
    setProblem('');
    setStarting(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: id ? { deviceId: { exact: id } } : { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      stream = s;
      const track = s.getVideoTracks()[0];
      setCameraId(track?.getSettings().deviceId ?? null);
      // Device ids are only listed once permission has been given, so the list is read after starting.
      const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      setCameras(devices.filter((d) => d.kind === 'videoinput' && d.deviceId).map((d) => d.deviceId));
      setLive(true);
      if (video) {
        video.srcObject = s;
        await video.play().catch(() => undefined);
      }
    } catch (err) {
      setProblem(cameraProblem(classifyMediaError(err)));
    } finally {
      setStarting(false);
    }
  }

  function cancelCountdown() {
    clearInterval(timer);
    timer = undefined;
    setCount(0);
  }

  function shoot() {
    const seconds = Number(delay());
    if (seconds === 0) return void capture();
    setCount(seconds);
    timer = setInterval(() => {
      const left = count() - 1;
      if (left > 0) return setCount(left);
      cancelCountdown();
      void capture();
    }, 1000);
  }

  async function capture() {
    if (!video || !video.videoWidth) return;
    const w = video.videoWidth;
    const h = video.videoHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return setProblem('This browser could not make a drawing surface for the photo.');
    if (mirror()) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    try {
      const blob = await blobOf(canvas, format() === 'png' ? 'image/png' : 'image/jpeg', format() === 'png' ? undefined : 0.92);
      dropPhoto();
      setPhoto({ url: URL.createObjectURL(blob), name: photoName(new Date(), format()), bytes: blob.size, w, h });
    } catch {
      setProblem('The photo could not be saved in this browser.');
    }
  }

  const switchTo = () => {
    const next = nextCamera(cameras(), cameraId());
    if (next) void start(next);
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="webcam-photo" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <p class="m-0 text-sm text-muted">The camera picture stays in this page. Nothing is recorded or sent anywhere; a photo exists only when you take it, and only you download it.</p>

        <Show when={!blocked()}>
          <div class="flex flex-wrap gap-2">
            <Show when={!live()} fallback={<GhostButton onClick={stop}>Stop the camera</GhostButton>}>
              <Button onClick={() => void start(null)} disabled={starting()}>
                {starting() ? 'Starting…' : 'Start the camera'}
              </Button>
            </Show>
            <Show when={live() && cameras().length > 1}>
              <GhostButton onClick={switchTo}>Switch camera</GhostButton>
            </Show>
          </div>
        </Show>

        <Show when={problem()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {problem()}
          </p>
        </Show>

        <div classList={{ hidden: !live() }} class="space-y-4">
          <div class="relative overflow-hidden rounded border border-border bg-bg">
            <video
              ref={video}
              muted
              playsinline
              aria-label="Camera view"
              class="block w-full"
              style={{ transform: mirror() ? 'scaleX(-1)' : 'none' }}
            />
            <Show when={count() > 0}>
              <span class="absolute inset-0 flex items-center justify-center" aria-live="assertive">
                <span class="flex h-24 w-24 items-center justify-center rounded-full bg-accent font-mono text-5xl font-bold text-accent-fg">{count()}</span>
              </span>
            </Show>
          </div>
          <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div>
              <p class="mb-1 text-sm font-medium">Countdown</p>
              <SegmentedControl
                aria-label="Countdown"
                value={delay()}
                onChange={setDelay}
                options={COUNTDOWNS.map((s) => ({ value: String(s), label: s === 0 ? 'None' : `${s} s` }))}
              />
            </div>
            <div>
              <p class="mb-1 text-sm font-medium">Save as</p>
              <SegmentedControl
                aria-label="Save as"
                value={format()}
                onChange={setFormat}
                options={[
                  { value: 'jpg', label: 'JPEG' },
                  { value: 'png', label: 'PNG' },
                ]}
              />
            </div>
            <CheckField id="webcam-photo-mirror" label="Mirror the picture, in the photo too" checked={mirror()} onChange={setMirror} />
          </div>
          <div class="flex flex-wrap gap-2">
            <Show when={count() === 0} fallback={<GhostButton onClick={cancelCountdown}>Cancel the countdown</GhostButton>}>
              <Button onClick={shoot}>Take a photo</Button>
            </Show>
          </div>
        </div>

        <Show when={photo()}>
          {(p) => (
            <div class="space-y-3">
              <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                Photo taken: {p().w} × {p().h} px, {fileSize(p().bytes)}.
              </p>
              <img src={p().url} alt="The photo you took" class="block max-h-80 max-w-full rounded border border-border" />
              <a href={p().url} download={p().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                Download {p().name}
              </a>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="webcam-photo" copy={copy} />
    </main>
  );
}
