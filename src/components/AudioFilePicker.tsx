import { createSignal, onMount, Show, type JSX } from 'solid-js';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import type { AnyToolKey } from '../i18n/routes';
import { sniffAudio } from '@core/audio/sniff';

/**
 * Opening an audio file for the analysis tools (inspector, waveform,
 * spectrogram): the capability gate, the file input and the decode.
 *
 * The decode runs on an OfflineAudioContext at the file's own sample rate,
 * read from its header by sniffAudio. decodeAudioData resamples to its
 * context's rate, so an ordinary AudioContext would turn a 16 kHz recording
 * into 48 kHz samples and every number derived from them would describe the
 * resampled copy. When the header is not recognised the file is decoded at
 * 48 kHz and `nativeRate` says so, so the page can be honest about it.
 */

export interface LoadedAudio {
  name: string;
  buffer: AudioBuffer;
  format: string | null;
  /** False when the original rate was unknown and the samples are resampled to 48 kHz. */
  nativeRate: boolean;
  file: File;
}

const FALLBACK_RATE = 48000;
/** Past this, the decoded samples alone can run to gigabytes. */
const MAX_BYTES = 300 * 1024 * 1024;

/** Copies of each channel, safe to transfer to a worker while the page keeps the buffer. */
export const channelCopies = (b: AudioBuffer): Float32Array[] =>
  Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c).slice());

/** The file name without its extension, for naming a download. */
export const baseName = (name: string): string => name.replace(/\.[^.]+$/, '') || 'audio';

async function decode(file: File): Promise<LoadedAudio> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const sniffed = sniffAudio(bytes.subarray(0, Math.min(bytes.length, 4 * 1024 * 1024)));
  const rate = sniffed.sampleRate ?? FALLBACK_RATE;
  let ctx: OfflineAudioContext;
  try {
    ctx = new OfflineAudioContext(1, 1, rate);
  } catch {
    // A rate the browser will not open a context at (under 3 kHz, say): resample instead.
    ctx = new OfflineAudioContext(1, 1, FALLBACK_RATE);
  }
  const buffer = await ctx.decodeAudioData(bytes.buffer);
  return { name: file.name, buffer, format: sniffed.format, nativeRate: buffer.sampleRate === sniffed.sampleRate, file };
}

export default function AudioFilePicker(props: {
  tool: AnyToolKey;
  id: string;
  onLoad: (a: LoadedAudio) => void;
  busy?: boolean;
  children?: JSX.Element;
}) {
  const [supported, setSupported] = createSignal(true);
  const [state, setState] = createSignal<'idle' | 'decoding'>('idle');
  const [error, setError] = createSignal('');
  let generation = 0;

  onMount(() => setSupported(evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported));

  async function pick(file: File | undefined) {
    if (!file) return;
    const mine = ++generation;
    setError('');
    if (file.size > MAX_BYTES) {
      setError('This file is over 300 MB. Decoded audio takes about ten times the space of an MP3, which is more than a browser tab can hold. Trim it first.');
      return;
    }
    setState('decoding');
    try {
      const loaded = await decode(file);
      if (mine === generation) props.onLoad(loaded);
    } catch {
      if (mine === generation)
        setError('This browser could not decode that file as audio. It may be damaged, or in a format the browser does not play, such as some WMA or AMR files. Convert it to WAV or MP3 first.');
    } finally {
      if (mine === generation) setState('idle');
    }
  }

  return (
    <Show
      when={supported()}
      fallback={
        <p class="rounded border border-danger bg-danger-soft p-4 text-sm text-fg" role="alert">
          This browser cannot decode audio in the page (it has no Web Audio API or no Web Workers), so this tool cannot run here. A current Chrome, Edge, Firefox or Safari can.
        </p>
      }
    >
      <div>
        <label class="mb-2 block text-sm font-medium" for={props.id}>
          Audio file
        </label>
        <input
          id={props.id}
          type="file"
          accept="audio/*,.wav,.mp3,.m4a,.aac,.flac,.ogg,.opus,.webm"
          disabled={props.busy || state() === 'decoding'}
          onChange={(e) => void pick(e.currentTarget.files?.[0])}
          class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
        />
        <p class="mb-0 mt-2 text-xs text-muted">
          {state() === 'decoding' ? 'Decoding…' : 'WAV, MP3, M4A, FLAC, Ogg and Opus. The file is read in this tab and is not uploaded.'}
        </p>
      </div>
      <Show when={error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>
      {props.children}
    </Show>
  );
}
