import { createSignal, onCleanup, onMount, Show, type Accessor, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import { GhostButton, download } from './DesignControls';
import { useHoldWorkWhile } from '../lib/work-guard';
import { classifyMediaError, mediaSupport, meterFraction, rmsLevel, type MediaFault } from '@core/media/diagnose';
import { IDLE, elapsedMs, formatDuration, next, type RecEvent, type RecState } from '@core/media/recorder/state';
import { extForMime, recordingName, type RecordingKind } from '@core/media/recorder/formats';
import { recorderProblem, screenSupport, type RecordSource } from '@core/media/recorder/problems';
import { fileSize } from '@core/image/view/zoom';

/**
 * The part the voice, webcam and screen recorders share: a MediaRecorder
 * driven by the pure state machine in core/media/recorder/state, the
 * Start / Pause / Stop controls, and the finished recording with its Save
 * button.
 *
 * The recording is a list of Blob chunks in this tab's memory and nowhere
 * else. While one is running or is finished but unsaved, the page holds back
 * an update reload (lib/work-guard), because closing or reloading the tab is
 * the one way it can be lost.
 */

export interface Acquired {
  /** The stream to record. */
  stream: MediaStream;
  /** Lets go of the devices; called once the recording ends or the page is left. */
  release: () => void;
  /** Tracks whose ending (the browser's "Stop sharing", an unplugged mic) finishes the recording. */
  watch?: MediaStreamTrack[];
}

export interface Recording {
  blob: Blob;
  url: string;
  name: string;
  /** Short container name for buttons: WebM, MP4, Ogg. */
  label: string;
  duration: number;
}

/** A failure of a second device (the screen recorder's microphone), so the message names the right one. */
export class SourceError extends Error {
  constructor(
    readonly fault: MediaFault,
    readonly source: RecordSource,
  ) {
    super(`${source}: ${fault}`);
  }
}

/** Why this browser cannot record from `source`, or '' when it can. */
export function cannotRecord(source: RecordSource): string {
  const md = typeof navigator === 'undefined' ? undefined : navigator.mediaDevices;
  const support = source === 'screen' ? screenSupport(md, window.isSecureContext) : mediaSupport();
  if (support !== 'ok') return recorderProblem(support, source);
  if (typeof MediaRecorder === 'undefined')
    return 'This browser cannot save a live recording to a file: it has no MediaRecorder. A current Chrome, Edge, Firefox or Safari has one.';
  return '';
}

const LABELS: Record<string, string> = { webm: 'WebM', mp4: 'MP4', m4a: 'MP4', ogg: 'Ogg', mkv: 'Matroska' };

export function createRecorder(opts: {
  kind: RecordingKind;
  source: RecordSource;
  /** File name prefix: recording-2026-12-05-143007.webm. */
  prefix: string;
  mimeType: Accessor<string | undefined>;
  acquire: () => Promise<Acquired>;
}) {
  const [state, setState] = createSignal<RecState>(IDLE);
  const [now, setNow] = createSignal(0);
  const [bytes, setBytes] = createSignal(0);
  const [live, setLive] = createSignal<MediaStream | null>(null);
  const [recording, setRecording] = createSignal<Recording | null>(null);
  const [saved, setSaved] = createSignal(false);
  const [problem, setProblem] = createSignal('');
  let recorder: MediaRecorder | null = null;
  let held: Acquired | null = null;
  let chunks: Blob[] = [];
  let startedAt = new Date();
  let clock: ReturnType<typeof setInterval> | undefined;
  /** Bumped on every start, so a late onstop from an abandoned recorder does nothing. */
  let generation = 0;

  const send = (e: RecEvent) => setState((s) => next(s, e));
  const busy = () => ['asking', 'recording', 'paused'].includes(state().phase);
  useHoldWorkWhile(() => busy() || (recording() !== null && !saved()));

  function releaseDevices() {
    clearInterval(clock);
    clock = undefined;
    held?.release();
    held = null;
    setLive(null);
  }

  function dropRecording() {
    const r = recording();
    if (r) URL.revokeObjectURL(r.url);
    setRecording(null);
    setSaved(false);
  }

  async function start() {
    if (busy()) return;
    dropRecording();
    setProblem('');
    send({ type: 'ask' });
    const mine = ++generation;
    let got: Acquired;
    try {
      got = await opts.acquire();
    } catch (err) {
      if (mine !== generation) return;
      const fault = err instanceof SourceError ? err.fault : classifyMediaError(err);
      send({ type: 'fail', fault });
      setProblem(recorderProblem(fault, err instanceof SourceError ? err.source : opts.source));
      return;
    }
    if (mine !== generation) return got.release();
    held = got;

    let rec: MediaRecorder;
    try {
      const mimeType = opts.mimeType();
      rec = new MediaRecorder(got.stream, mimeType ? { mimeType } : undefined);
    } catch {
      releaseDevices();
      send({ type: 'fail', fault: 'unknown' });
      setProblem('This browser could not record in the chosen format. Choose another format and try again.');
      return;
    }
    recorder = rec;
    chunks = [];
    setBytes(0);
    rec.ondataavailable = (e) => {
      if (e.data.size === 0) return;
      chunks.push(e.data);
      setBytes((b) => b + e.data.size);
    };
    rec.onstop = () => {
      if (mine !== generation) return;
      // The browser stops the recorder on its own when every track ends; count that as Stop.
      send({ type: 'stop', at: performance.now() });
      recorder = null;
      const type = rec.mimeType || opts.mimeType() || chunks[0]?.type || '';
      const blob = new Blob(chunks, { type });
      chunks = [];
      const ext = extForMime(type, opts.kind);
      const s = state();
      setRecording({
        blob,
        url: URL.createObjectURL(blob),
        name: recordingName(opts.prefix, startedAt, ext),
        label: LABELS[ext] ?? ext.toUpperCase(),
        duration: s.phase === 'stopped' ? s.duration : 0,
      });
      setBytes(blob.size);
      releaseDevices();
    };
    rec.onerror = () => {
      if (mine !== generation) return;
      // Whatever arrived before the error is still a playable recording, so it is kept.
      setProblem('The recording stopped because the browser reported an error. What was recorded until then is below.');
      stop();
    };
    for (const t of got.watch ?? got.stream.getTracks()) t.addEventListener('ended', () => mine === generation && stop());

    startedAt = new Date();
    // A one-second timeslice keeps the size on screen current and means a crash mid-way loses a second, not everything.
    rec.start(1000);
    send({ type: 'start', at: performance.now() });
    setLive(got.stream);
    setNow(performance.now());
    clock = setInterval(() => setNow(performance.now()), 250);
  }

  function pause() {
    if (state().phase !== 'recording' || !recorder) return;
    recorder.pause();
    send({ type: 'pause', at: performance.now() });
  }

  function resume() {
    if (state().phase !== 'paused' || !recorder) return;
    recorder.resume();
    send({ type: 'resume', at: performance.now() });
  }

  function stop() {
    const phase = state().phase;
    if (phase === 'asking') {
      // Leaving while the prompt is open: forget the request, release whatever it grants.
      generation++;
      send({ type: 'reset' });
      return;
    }
    if (phase !== 'recording' && phase !== 'paused') return;
    send({ type: 'stop', at: performance.now() });
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    else releaseDevices();
    recorder = null;
  }

  function discard() {
    dropRecording();
    setBytes(0);
    setProblem('');
    send({ type: 'reset' });
  }

  function save() {
    const r = recording();
    if (!r) return;
    download(r.blob, r.name);
    setSaved(true);
  }

  onCleanup(() => {
    generation++;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    releaseDevices();
    dropRecording();
  });

  return {
    state,
    elapsed: () => elapsedMs(state(), now()),
    bytes,
    live,
    recording,
    problem,
    busy,
    start,
    pause,
    resume,
    stop,
    discard,
    save,
    markSaved: () => setSaved(true),
    /** Lets a page show its own failure (an extra save format) in the same place. */
    setProblem,
  };
}

export type Recorder = ReturnType<typeof createRecorder>;

/**
 * A live microphone level, drawn on a canvas.
 *
 * Read-only: an AnalyserNode taps the stream, nothing is stored. The colours
 * are read from the theme tokens at draw time, so the meter follows a switch
 * between light and dark mid-recording.
 */
export function LevelMeter(props: { stream: MediaStream; label?: string }) {
  let canvas!: HTMLCanvasElement;
  const [pct, setPct] = createSignal(0);
  onMount(() => {
    if (typeof AudioContext === 'undefined' || props.stream.getAudioTracks().length === 0) return;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    const source = ctx.createMediaStreamSource(props.stream);
    source.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let level = 0;
    let raf = 0;
    let frame = 0;
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      // Peak and decay, as on a hardware meter: raw speech RMS drops to zero between syllables and strobes.
      level = Math.max(rmsLevel(buf), level * 0.92);
      const f = meterFraction(level);
      const g = canvas.getContext('2d');
      if (g) {
        const css = getComputedStyle(document.documentElement);
        const w = canvas.width;
        const h = canvas.height;
        g.clearRect(0, 0, w, h);
        g.fillStyle = css.getPropertyValue('--zen-color-border').trim() || 'gray';
        g.fillRect(0, 0, w, h);
        g.fillStyle = css.getPropertyValue('--zen-color-primary').trim() || 'gray';
        g.fillRect(0, 0, Math.round(w * f), h);
      }
      // The accessible value changes a few times a second, not sixty.
      if (++frame % 10 === 0) setPct(Math.round(f * 100));
      raf = requestAnimationFrame(tick);
    };
    tick();
    onCleanup(() => {
      cancelAnimationFrame(raf);
      source.disconnect();
      void ctx.close();
    });
  });
  return (
    <canvas
      ref={canvas}
      width={480}
      height={12}
      role="meter"
      aria-label={props.label ?? 'Microphone level'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct()}
      class="block h-3 w-full rounded"
    />
  );
}

/**
 * The controls and the result. `before` holds the page's options, shown while
 * nothing is recording; `during` holds its preview or meter.
 */
export default function RecorderShell(props: {
  rec: Recorder;
  /** False when the page has already said why this browser cannot record. */
  canStart?: boolean;
  before?: JSX.Element;
  during?: JSX.Element;
  /** Plays the finished recording. */
  player: (url: string) => JSX.Element;
  /** More ways to save, beside the native format (the voice recorder's WAV). */
  extraSave?: JSX.Element;
}) {
  const r = props.rec;
  const phase = () => r.state().phase;
  const idle = () => !r.busy();

  return (
    <div class="space-y-5">
      <Show when={idle()}>{props.before}</Show>

      <div class="flex flex-wrap items-center gap-2">
        <Show when={idle()}>
          <Button onClick={() => void r.start()} disabled={props.canStart === false}>
            {r.recording() ? 'Record again' : 'Start recording'}
          </Button>
        </Show>
        <Show when={phase() === 'asking'}>
          <GhostButton onClick={r.stop}>Cancel</GhostButton>
        </Show>
        <Show when={phase() === 'recording'}>
          <GhostButton onClick={r.pause}>Pause</GhostButton>
        </Show>
        <Show when={phase() === 'paused'}>
          <GhostButton onClick={r.resume}>Resume</GhostButton>
        </Show>
        <Show when={phase() === 'recording' || phase() === 'paused'}>
          <Button onClick={r.stop}>Stop</Button>
        </Show>
      </div>

      <Show when={phase() !== 'idle' && phase() !== 'error'}>
        <p class="m-0 font-mono text-sm text-fg" role="status" aria-live="polite">
          {phase() === 'asking'
            ? 'Waiting for permission…'
            : phase() === 'recording'
              ? `Recording ${formatDuration(r.elapsed())} · ${fileSize(r.bytes())}`
              : phase() === 'paused'
                ? `Paused at ${formatDuration(r.elapsed())} · ${fileSize(r.bytes())}`
                : r.recording()
                  ? ''
                  : 'Finishing the file…'}
        </p>
      </Show>

      <Show when={r.problem()}>
        <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {r.problem()}
        </p>
      </Show>

      <Show when={r.live()}>{props.during}</Show>

      <Show when={r.recording()}>
        {(rec) => (
          <div class="space-y-3">
            <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              Recording ready: {formatDuration(rec().duration)}, {fileSize(rec().blob.size)}, {rec().label}.
            </p>
            {props.player(rec().url)}
            <div class="flex flex-wrap gap-2">
              <Button onClick={r.save}>Save {rec().label}</Button>
              {props.extraSave}
              <GhostButton onClick={r.discard}>Discard</GhostButton>
            </div>
            <p class="m-0 text-xs text-muted">
              This recording exists only in this tab until you save it. Closing or reloading the tab loses it.
            </p>
          </div>
        )}
      </Show>
    </div>
  );
}
