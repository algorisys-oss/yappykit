import { createSignal, onMount, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import RecorderShell, { LevelMeter, SourceError, cannotRecord, createRecorder } from '../../components/RecorderShell';
import { CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/screen-recorder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { classifyMediaError, mediaSupport } from '@core/media/diagnose';
import { recordingFormats, type RecordingFormat } from '@core/media/recorder/formats';
import copy from '../../catalogue/screen-recorder/copy';

/**
 * Screen Recorder (English only; see src/catalogue). getDisplayMedia shares a
 * screen, window or tab; the microphone, when wanted, is asked for first, so
 * a refused microphone is reported as the microphone and not as the screen.
 * A recording has one sound track, so when both the shared sound and the
 * microphone are present they are mixed through Web Audio. The browser's own
 * "Stop sharing" bar ends the video track, and that finishes the recording
 * the same way the Stop button does.
 */
export default function Tool() {
  useSeo('screen-recorder', copy);
  const [blocked, setBlocked] = createSignal('');
  const [formats, setFormats] = createSignal<RecordingFormat[]>([]);
  const [format, setFormat] = createSignal('');
  const [withMic, setWithMic] = createSignal(false);
  const [withShared, setWithShared] = createSignal(true);
  const [micOk, setMicOk] = createSignal(false);
  const [mixOk, setMixOk] = createSignal(false);
  const [mic, setMic] = createSignal<MediaStream | null>(null);
  const [note, setNote] = createSignal('');

  const rec = createRecorder({
    kind: 'video',
    source: 'screen',
    prefix: 'screen',
    mimeType: () => formats().find((f) => f.container === format())?.mimeType,
    acquire: async () => {
      setNote('');
      let voice: MediaStream | null = null;
      if (withMic() && micOk()) {
        try {
          voice = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err) {
          throw new SourceError(classifyMediaError(err), 'microphone');
        }
      }
      let display: MediaStream;
      try {
        display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30 } }, audio: withShared() });
      } catch (err) {
        voice?.getTracks().forEach((t) => t.stop());
        throw err;
      }
      const screen = display.getVideoTracks()[0]!;
      const sounds = [...display.getAudioTracks(), ...(voice?.getAudioTracks() ?? [])];
      if (withShared() && display.getAudioTracks().length === 0)
        setNote('No sound came with this share. Only a browser tab, or on Windows and ChromeOS the whole screen, can share its sound, and only when Share audio is ticked in the picker.');

      let ctx: AudioContext | null = null;
      let sound: MediaStreamTrack | undefined = sounds[0];
      if (sounds.length > 1) {
        if (mixOk()) {
          ctx = new AudioContext();
          const out = ctx.createMediaStreamDestination();
          for (const t of sounds) ctx.createMediaStreamSource(new MediaStream([t])).connect(out);
          sound = out.stream.getAudioTracks()[0];
        } else {
          // Without Web Audio there is no mixing two sounds into the one track a file holds; the voice wins.
          sound = voice!.getAudioTracks()[0];
          setNote('This browser cannot mix two sounds, so the recording has your microphone and not the shared sound.');
        }
      }
      setMic(voice);
      return {
        stream: new MediaStream(sound ? [screen, sound] : [screen]),
        watch: [screen],
        release: () => {
          display.getTracks().forEach((t) => t.stop());
          voice?.getTracks().forEach((t) => t.stop());
          void ctx?.close();
          setMic(null);
        },
      };
    },
  });

  onMount(() => {
    setBlocked(cannotRecord('screen'));
    setMicOk(mediaSupport() === 'ok');
    setMixOk(typeof AudioContext !== 'undefined');
    if (typeof MediaRecorder === 'undefined') return;
    const f = recordingFormats('video', (t) => MediaRecorder.isTypeSupported(t));
    setFormats(f);
    setFormat(f[0]?.container ?? '');
  });

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="screen-recorder" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <p class="m-0 text-sm text-muted">
          The video is kept in this tab's memory and is never uploaded. It becomes a file only when you save it.
        </p>
        <p class="m-0 text-sm text-muted">
          Phones and tablets cannot record the screen from a web page; this works in Chrome, Edge, Firefox and Safari on a computer.
          Chrome and Edge can share a tab's sound, and on Windows and ChromeOS the whole system's sound. Safari and Firefox share no
          sound from the screen, so use the microphone to talk over it.
        </p>
        <Show when={blocked()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {blocked()}
          </p>
        </Show>
        <RecorderShell
          rec={rec}
          canStart={!blocked()}
          before={
            <Show when={!blocked()}>
              <div class="space-y-1">
                <CheckField id="screen-recorder-shared" label="Record the tab or system sound when the browser offers it" checked={withShared()} onChange={setWithShared} />
                <Show
                  when={micOk()}
                  fallback={<p class="m-0 text-sm text-muted">This browser offers no microphone to this page, so the recording has no voice-over.</p>}
                >
                  <CheckField id="screen-recorder-mic" label="Record my microphone too" checked={withMic()} onChange={setWithMic} />
                </Show>
                <Show when={formats().length > 1}>
                  <div class="pt-2">
                    <p class="mb-1 text-sm font-medium">Save as</p>
                    <SegmentedControl aria-label="Save as" value={format()} onChange={setFormat} options={formats().map((f) => ({ value: f.container, label: f.label }))} />
                  </div>
                </Show>
              </div>
            </Show>
          }
          during={
            <div class="space-y-2">
              <p class="m-0 text-sm text-fg">Recording what you shared. Press Stop here, or the browser's Stop sharing button, to finish.</p>
              <Show when={mic()} keyed>
                {(m) => <LevelMeter stream={m} />}
              </Show>
            </div>
          }
          player={(url) => <video controls playsinline src={url} aria-label="Your recording" class="block w-full rounded border border-border bg-bg" />}
        />
        <Show when={note()}>
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
            {note()}
          </p>
        </Show>
      </div>
      <ToolContent route="screen-recorder" copy={copy} />
    </main>
  );
}
