import { createSignal, For, Match, onCleanup, onMount, Show, Switch } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { GhostButton, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/qr-scanner';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isImage } from '../../lib/paste';
import { decodeImage } from '@core/image/canvas-codec';
import { describeScan, fitWithin, type Scan } from '@core/qr/scan';
import type { ScanRequest } from '@core/qr/scan.worker';
import copy from '../../catalogue/qr-scanner/copy';

/**
 * QR Code Scanner (English only; see src/catalogue).
 *
 * Reads a QR code from a picked or pasted image, or from the camera where the
 * browser offers one. Decoding is the browser's own BarcodeDetector where it
 * exists, and jsQR in a worker everywhere else, on a downscaled copy so a
 * 12-megapixel photo never stalls the page. Nothing scanned is ever opened by
 * itself: the text is shown, links are taken apart, and the visitor decides.
 */

/** Sizes to try, long side in pixels: most codes read at the first, small codes in big photos need the second. */
const FILE_PASSES = [1200, 2400];
/** Camera frames are already close-up, and smaller frames keep the loop quick on a phone. */
const CAMERA_MAX = 720;
const CAMERA_GAP_MS = 150;

const UI = {
  pick: 'Choose an image with a QR code',
  reading: 'Looking for a QR code…',
  notFound:
    'No QR code was found in this image. Try a sharper photo with the whole code in view and its white border showing, or crop closer to the code.',
  failed: 'This file could not be read as an image.',
  noCamera:
    'This browser does not offer a camera to this page. Cameras need a secure (https) page, a device with a camera and a browser that allows it. Upload or paste a photo of the code instead.',
  denied: 'Camera access was refused. Allow it in your browser’s site settings, or upload a photo of the code instead.',
  cameraFailed: 'The camera could not be started. It may be in use by another app. Upload a photo of the code instead.',
  aiming: 'Point the camera at the code. Hold still until it is read.',
};

interface Detector {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>;
}
type DetectorClass = new (opts: { formats: string[] }) => Detector;

export default function Tool() {
  const { m } = useI18n();
  useSeo('qr-scanner', copy);
  const { copied, copy: copyText } = useCopy();
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [scan, setScan] = createSignal<Scan | null>(null);
  const [cameraOk, setCameraOk] = createSignal(false);
  const [filming, setFilming] = createSignal(false);
  let video: HTMLVideoElement | undefined;
  let stream: MediaStream | null = null;
  let loop = 0;

  onMount(() => setCameraOk(typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'));

  // The native detector, when the browser has one that reads QR codes.
  let detector: Detector | null | undefined;
  async function nativeDetector(): Promise<Detector | null> {
    if (detector !== undefined) return detector;
    detector = null;
    const D = (globalThis as { BarcodeDetector?: DetectorClass & { getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
    if (!D) return null;
    try {
      const formats = (await D.getSupportedFormats?.()) ?? ['qr_code'];
      if (formats.includes('qr_code')) detector = new D({ formats: ['qr_code'] });
    } catch {
      detector = null;
    }
    return detector;
  }

  // One worker for the page's life: the camera sends it frame after frame.
  // It answers in the order it was asked (jsQR is synchronous), so replies
  // are matched to requests first in, first out, and a camera frame still in
  // flight when a file is picked cannot answer for the file.
  let worker: Worker | null | undefined;
  const waiting: Array<{ resolve: (v: string | null) => void; reject: (e: Error) => void }> = [];
  function scanWorker(): Worker | null {
    if (worker !== undefined) return worker;
    if (typeof Worker === 'undefined') return (worker = null);
    const w = new Worker(new URL('../../core/qr/scan.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<{ ok: boolean; value?: string | null; error?: string }>) => {
      const next = waiting.shift();
      if (e.data.ok) next?.resolve(e.data.value ?? null);
      else next?.reject(new Error(e.data.error));
    };
    w.onerror = () => {
      waiting.splice(0).forEach((p) => p.reject(new Error('The background reader failed.')));
      w.terminate();
      worker = null;
    };
    return (worker = w);
  }
  onCleanup(() => worker?.terminate());

  function inWorker(w: Worker, req: ScanRequest): Promise<string | null> {
    return new Promise((resolve, reject) => {
      waiting.push({ resolve, reject });
      w.postMessage(req, [req.pixels.buffer]);
    });
  }

  async function readCanvas(canvas: HTMLCanvasElement): Promise<string | null> {
    const native = await nativeDetector();
    if (native) {
      try {
        const found = await native.detect(canvas);
        if (found[0]) return found[0].rawValue;
      } catch {
        // Fall through to jsQR: some platforms list qr_code and then fail on it.
      }
    }
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const req: ScanRequest = { pixels: data, width, height };
    const w = scanWorker();
    if (w) {
      try {
        return await inWorker(w, req);
      } catch {
        worker = null;
      }
    }
    // No workers: the same decoder here, on a frame small enough to stay quick.
    const { default: jsQR } = await import('jsqr');
    return jsQR(req.pixels, width, height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
  }

  function draw(source: CanvasImageSource, w: number, h: number, max: number): HTMLCanvasElement {
    const size = fitWithin(w, h, max);
    const canvas = document.createElement('canvas');
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // A white ground first, so a transparent PNG's code is dark on light.
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size.w, size.h);
      ctx.drawImage(source, 0, 0, size.w, size.h);
    }
    return canvas;
  }

  async function readFile(file: File) {
    stopCamera();
    setError('');
    setScan(null);
    setBusy(true);
    try {
      const image = await decodeImage(file);
      try {
        let text: string | null = null;
        for (const max of FILE_PASSES) {
          text = await readCanvas(draw(image.bitmap, image.width, image.height, max));
          if (text !== null || Math.max(image.width, image.height) <= max) break;
        }
        if (text === null) setError(UI.notFound);
        else setScan(describeScan(text));
      } finally {
        image.close();
      }
    } catch {
      setError(UI.failed);
    } finally {
      setBusy(false);
    }
  }

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const picked = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (picked) void readFile(picked);
  }
  usePasteFiles(isImage, (files) => void readFile(files[0]!));

  async function startCamera() {
    setError('');
    setScan(null);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      setError(name === 'NotAllowedError' || name === 'SecurityError' ? UI.denied : UI.cameraFailed);
      return;
    }
    setFilming(true);
    if (!video) return;
    video.srcObject = stream;
    await video.play().catch(() => undefined);
    const mine = ++loop;
    const tick = async () => {
      if (mine !== loop || !video) return;
      if (video.readyState >= 2 && video.videoWidth > 0) {
        const text = await readCanvas(draw(video, video.videoWidth, video.videoHeight, CAMERA_MAX)).catch(() => null);
        if (mine !== loop) return;
        if (text !== null) {
          stopCamera();
          setScan(describeScan(text));
          return;
        }
      }
      setTimeout(() => void tick(), CAMERA_GAP_MS);
    };
    void tick();
  }

  function stopCamera() {
    loop++;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    if (video) video.srcObject = null;
    setFilming(false);
  }
  onCleanup(stopCamera);

  const kindLabel = (s: Scan) =>
    ({ link: 'A web link', 'other-link': 'A link for another app', wifi: 'A Wi-Fi network', contact: 'A contact card', email: 'An email address', phone: 'A phone number', text: 'Plain text' })[s.kind];

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="qr-scanner" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-4">
        <div>
          <label class="mb-2 block text-sm font-medium" for="qr-scan-file">
            {UI.pick}
          </label>
          <input
            id="qr-scan-file"
            type="file"
            accept="image/*,.heic,.heif"
            onChange={onPick}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
        </div>

        <Show when={cameraOk()} fallback={<p class="text-sm text-muted">{UI.noCamera}</p>}>
          <div class="flex flex-wrap gap-2">
            <Show when={!filming()} fallback={<GhostButton onClick={stopCamera}>Stop the camera</GhostButton>}>
              <Button onClick={() => void startCamera()}>Scan with the camera</Button>
            </Show>
          </div>
        </Show>
        <div classList={{ hidden: !filming() }} class="space-y-2">
          <video ref={video} muted playsinline class="block w-full max-w-md rounded border border-border bg-bg" aria-label="Camera view" />
          <p class="text-sm text-muted" role="status">
            {UI.aiming}
          </p>
        </div>
      </div>

      <Show when={busy()}>
        <p class="mt-6 text-sm text-muted" role="status">
          {UI.reading}
        </p>
      </Show>
      <Show when={error()}>
        <p class="mt-6 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>

      <Show when={scan()}>
        {(s) => (
          <section class="mt-6 space-y-4 rounded border border-border bg-surface p-4" aria-label="What the code says">
            <h2 class="m-0 text-base font-semibold">{kindLabel(s())}</h2>
            <Switch>
              <Match when={s().kind === 'link' && s()}>
                {(l) => {
                  const link = () => l() as Extract<Scan, { kind: 'link' }>;
                  return (
                    <div class="space-y-3">
                      <p class="m-0 text-sm">
                        This goes to <strong class="font-mono text-fg">{link().site}</strong>
                        <Show when={link().host !== link().site}>
                          {' '}
                          (address <span class="font-mono">{link().host}</span>)
                        </Show>
                        . Nothing has been opened.
                      </p>
                      <Show when={link().warnings.length > 0}>
                        <ul class="m-0 space-y-1 rounded border border-danger bg-danger-soft p-3 ps-8 text-sm text-fg" role="alert">
                          <For each={link().warnings}>{(w) => <li>{w}</li>}</For>
                        </ul>
                      </Show>
                      <a
                        href={link().url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        class="inline-flex min-h-11 items-center rounded border border-border px-4 text-sm font-medium text-accent hover:border-accent"
                      >
                        Open {link().host} in a new tab
                      </a>
                    </div>
                  );
                }}
              </Match>
              <Match when={s().kind === 'other-link' && s()}>
                {(o) => (
                  <ul class="m-0 space-y-1 rounded border border-danger bg-danger-soft p-3 ps-8 text-sm text-fg" role="alert">
                    <For each={(o() as Extract<Scan, { kind: 'other-link' }>).warnings}>{(w) => <li>{w}</li>}</For>
                  </ul>
                )}
              </Match>
              <Match when={s().kind === 'wifi' && s()}>
                {(w) => {
                  const net = () => (w() as Extract<Scan, { kind: 'wifi' }>).network;
                  return (
                    <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                      <dt class="text-muted">Network</dt>
                      <dd class="m-0 font-mono">{net().ssid}</dd>
                      <dt class="text-muted">Password</dt>
                      <dd class="m-0 break-all font-mono">{net().security === 'nopass' ? 'None (open network)' : net().password}</dd>
                      <dt class="text-muted">Security</dt>
                      <dd class="m-0">{net().security === 'nopass' ? 'Open' : net().security}</dd>
                      <Show when={net().hidden}>
                        <dt class="text-muted">Hidden</dt>
                        <dd class="m-0">Yes, type the name in by hand</dd>
                      </Show>
                    </dl>
                  );
                }}
              </Match>
            </Switch>
            <div>
              <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label class="block text-sm font-medium" for="qr-scan-text">
                  Scanned text
                </label>
                <GhostButton onClick={() => void copyText('scan', s().text)}>{copied() === 'scan' ? 'Copied' : 'Copy'}</GhostButton>
              </div>
              <textarea
                id="qr-scan-text"
                readOnly
                rows={Math.min(8, Math.max(2, s().text.split('\n').length))}
                value={s().text}
                spellcheck={false}
                class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
              />
            </div>
          </section>
        )}
      </Show>

      <ToolContent route="qr-scanner" copy={copy} />
    </main>
  );
}
