import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import RecorderShell, { LevelMeter, cannotRecord, createRecorder } from '../../components/RecorderShell';
import { CheckField, GhostButton } from '../../components/DesignControls';
import { Preview } from '../previews/webcam-recorder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { classifyMediaError } from '@core/media/diagnose';
import { recordingFormats, type RecordingFormat } from '@core/media/recorder/formats';
import { recorderProblem } from '@core/media/recorder/problems';
import { RESOLUTION_TARGETS, resolutionReport, videoConstraints, type ResolutionTarget } from '@core/media/recorder/resolution';
import copy from '../../catalogue/webcam-recorder/copy';

interface Device {
  id: string;
  label: string;
}

/**
 * Webcam Recorder (English only; see src/catalogue). The camera is started
 * first, as a preview, so the framing, the device and the real resolution are
 * settled before anything is recorded; Start recording then records that same
 * stream. The camera stays on between takes and goes off on Stop the camera
 * or when the page is left.
 */
export default function Tool() {
  useSeo('webcam-recorder', copy);
  const [blocked, setBlocked] = createSignal('');
  const [problem, setProblem] = createSignal('');
  const [formats, setFormats] = createSignal<RecordingFormat[]>([]);
  const [format, setFormat] = createSignal('');
  const [target, setTarget] = createSignal<ResolutionTarget>('720p');
  const [cameras, setCameras] = createSignal<Device[]>([]);
  const [mics, setMics] = createSignal<Device[]>([]);
  const [cameraId, setCameraId] = createSignal('');
  const [micId, setMicId] = createSignal('');
  const [withSound, setWithSound] = createSignal(true);
  const [stream, setStream] = createSignal<MediaStream | null>(null);
  const [starting, setStarting] = createSignal(false);
  const [report, setReport] = createSignal('');
  let video: HTMLVideoElement | undefined;

  const rec = createRecorder({
    kind: 'video',
    source: 'camera',
    prefix: 'webcam',
    mimeType: () => formats().find((f) => f.container === format())?.mimeType,
    acquire: async () => {
      const s = stream();
      if (!s) throw new DOMException('The camera is not on.', 'NotFoundError');
      // The preview owns the camera; finishing a take leaves it running for the next one.
      return { stream: s, release: () => undefined };
    },
  });

  onMount(() => {
    setBlocked(cannotRecord('camera'));
    if (typeof MediaRecorder === 'undefined') return;
    const f = recordingFormats('video', (t) => MediaRecorder.isTypeSupported(t));
    setFormats(f);
    setFormat(f[0]?.container ?? '');
  });

  function stopCamera() {
    rec.stop();
    stream()?.getTracks().forEach((t) => t.stop());
    setStream(null);
    setReport('');
    if (video) video.srcObject = null;
  }
  onCleanup(stopCamera);

  async function startCamera() {
    stopCamera();
    setProblem('');
    setStarting(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints(target(), cameraId() || null),
        audio: withSound() ? (micId() ? { deviceId: { exact: micId() } } : true) : false,
      });
      setStream(s);
      const cam = s.getVideoTracks()[0];
      const set = cam?.getSettings() ?? {};
      setReport(resolutionReport(target(), set.width ?? 0, set.height ?? 0).text);
      setCameraId(set.deviceId ?? cameraId());
      setMicId(s.getAudioTracks()[0]?.getSettings().deviceId ?? micId());
      // Names are only listed once permission is given, so the lists are read after starting.
      const all = await navigator.mediaDevices.enumerateDevices().catch(() => [] as MediaDeviceInfo[]);
      const named = (kind: MediaDeviceKind, word: string) =>
        all.filter((d) => d.kind === kind && d.deviceId).map((d, i) => ({ id: d.deviceId, label: d.label || `${word} ${i + 1}` }));
      setCameras(named('videoinput', 'Camera'));
      setMics(named('audioinput', 'Microphone'));
      if (video) {
        video.srcObject = s;
        await video.play().catch(() => undefined);
      }
    } catch (err) {
      setProblem(recorderProblem(classifyMediaError(err), 'camera'));
    } finally {
      setStarting(false);
    }
  }

  /** A setting changed while the preview runs: restart it with the new one. */
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    if (stream() && !rec.busy()) void startCamera();
  };

  const select = 'box-border min-h-11 w-full rounded border border-border bg-bg px-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="webcam-recorder" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <p class="m-0 text-sm text-muted">
          The video is kept in this tab's memory and is never uploaded. It becomes a file only when you save it.
        </p>
        <Show when={blocked()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {blocked()}
          </p>
        </Show>

        <Show when={!blocked() && !rec.busy()}>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="mb-1 text-sm font-medium">Quality</p>
              <SegmentedControl
                aria-label="Quality"
                value={target()}
                onChange={change(setTarget)}
                options={(Object.keys(RESOLUTION_TARGETS) as ResolutionTarget[]).map((t) => ({ value: t, label: t }))}
              />
            </div>
            <Show when={formats().length > 1}>
              <div>
                <p class="mb-1 text-sm font-medium">Save as</p>
                <SegmentedControl aria-label="Save as" value={format()} onChange={setFormat} options={formats().map((f) => ({ value: f.container, label: f.label }))} />
              </div>
            </Show>
            <Show when={cameras().length > 1}>
              <div>
                <label for="webcam-recorder-camera" class="mb-1 block text-sm font-medium">Camera</label>
                <select id="webcam-recorder-camera" class={select} value={cameraId()} onChange={(e) => change(setCameraId)(e.currentTarget.value)}>
                  <For each={cameras()}>{(d) => <option value={d.id}>{d.label}</option>}</For>
                </select>
              </div>
            </Show>
            <Show when={withSound() && mics().length > 1}>
              <div>
                <label for="webcam-recorder-mic" class="mb-1 block text-sm font-medium">Microphone</label>
                <select id="webcam-recorder-mic" class={select} value={micId()} onChange={(e) => change(setMicId)(e.currentTarget.value)}>
                  <For each={mics()}>{(d) => <option value={d.id}>{d.label}</option>}</For>
                </select>
              </div>
            </Show>
            <CheckField id="webcam-recorder-sound" label="Record sound from the microphone" checked={withSound()} onChange={change(setWithSound)} />
          </div>
          <div class="flex flex-wrap gap-2">
            <Show when={!stream()} fallback={<GhostButton onClick={stopCamera}>Stop the camera</GhostButton>}>
              <Button onClick={() => void startCamera()} disabled={starting()}>
                {starting() ? 'Starting…' : 'Start the camera'}
              </Button>
            </Show>
          </div>
        </Show>

        <Show when={problem()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {problem()}
          </p>
        </Show>

        <div classList={{ hidden: !stream() }} class="space-y-3">
          <video ref={video} muted playsinline aria-label="Camera preview" class="block w-full rounded border border-border bg-bg" />
          <Show when={report()}>
            <p class="m-0 text-sm text-muted">{report()}</p>
          </Show>
          <Show when={stream()} keyed>
            {(s) => (s.getAudioTracks().length ? <LevelMeter stream={s} /> : null)}
          </Show>
        </div>

        <Show when={stream() || rec.recording()}>
          <RecorderShell
            rec={rec}
            canStart={!!stream()}
            player={(url) => <video controls playsinline src={url} aria-label="Your recording" class="block w-full rounded border border-border bg-bg" />}
          />
        </Show>
      </div>
      <ToolContent route="webcam-recorder" copy={copy} />
    </main>
  );
}
