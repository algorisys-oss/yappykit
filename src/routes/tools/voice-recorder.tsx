import { createSignal, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import RecorderShell, { LevelMeter, cannotRecord, createRecorder } from '../../components/RecorderShell';
import { GhostButton, download } from '../../components/DesignControls';
import { Preview } from '../previews/voice-recorder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { recordingFormats } from '@core/media/recorder/formats';
import copy from '../../catalogue/voice-recorder/copy';

const NO_WAV =
  'This browser could not decode the recording to make a WAV. Save it in its own format instead; an audio converter can turn that into WAV.';

/**
 * Voice Recorder (English only; see src/catalogue). Records the microphone in
 * the browser's own format (WebM with Opus, or MP4 with AAC on Safari), and
 * can save a WAV instead: the recording is decoded by the browser and the PCM
 * is written in a worker, since an hour of audio is a lot of bytes to fill.
 */
export default function Tool() {
  useSeo('voice-recorder', copy);
  const [blocked, setBlocked] = createSignal('');
  const [mime, setMime] = createSignal<string | undefined>(undefined);
  const [wavBusy, setWavBusy] = createSignal(false);

  const rec = createRecorder({
    kind: 'audio',
    source: 'microphone',
    prefix: 'recording',
    mimeType: mime,
    acquire: async () => {
      // Cleanup is off: it is tuned for calls and makes a recording sound underwater.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
      });
      return { stream, release: () => stream.getTracks().forEach((t) => t.stop()) };
    },
  });

  onMount(() => {
    setBlocked(cannotRecord('microphone'));
    if (typeof MediaRecorder !== 'undefined') setMime(recordingFormats('audio', (t) => MediaRecorder.isTypeSupported(t))[0]?.mimeType);
  });

  async function saveWav() {
    const r = rec.recording();
    if (!r || typeof AudioContext === 'undefined') return rec.setProblem(NO_WAV);
    setWavBusy(true);
    rec.setProblem('');
    const ctx = new AudioContext();
    const worker = new Worker(new URL('../../core/media/recorder/wav.worker.ts', import.meta.url), { type: 'module' });
    try {
      const audio = await ctx.decodeAudioData(await r.blob.arrayBuffer());
      // Copies, so their buffers can be handed to the worker without detaching the AudioBuffer's own.
      const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i).slice());
      const buf = await new Promise<ArrayBuffer>((resolve, reject) => {
        worker.onmessage = (e: MessageEvent<{ ok: boolean; buf?: ArrayBuffer }>) => (e.data.ok && e.data.buf ? resolve(e.data.buf) : reject(new Error('encode')));
        worker.onerror = () => reject(new Error('worker'));
        worker.postMessage({ channels, sampleRate: audio.sampleRate }, channels.map((c) => c.buffer));
      });
      download(new Blob([buf], { type: 'audio/wav' }), r.name.replace(/\.[^.]+$/, '.wav'));
      rec.markSaved();
    } catch {
      rec.setProblem(NO_WAV);
    } finally {
      worker.terminate();
      void ctx.close();
      setWavBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="voice-recorder" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <p class="m-0 text-sm text-muted">
          The recording is kept in this tab's memory and is never uploaded. It becomes a file only when you save it.
        </p>
        <Show when={blocked()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {blocked()}
          </p>
        </Show>
        <RecorderShell
          rec={rec}
          canStart={!blocked()}
          during={
            <div class="space-y-1">
              <p class="m-0 text-sm font-medium">Microphone level</p>
              <LevelMeter stream={rec.live()!} />
            </div>
          }
          player={(url) => <audio controls src={url} aria-label="Your recording" class="block w-full" />}
          extraSave={
            <GhostButton onClick={() => void saveWav()} disabled={wavBusy()}>
              {wavBusy() ? 'Making the WAV…' : 'Save WAV'}
            </GhostButton>
          }
        />
      </div>
      <ToolContent route="voice-recorder" copy={copy} />
    </main>
  );
}
