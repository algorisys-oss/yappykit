import { createEffect, createSignal, For, on, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import { GhostButton, RangeField, SelectField, download } from './DesignControls';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import type { AnyToolKey } from '../i18n/routes';
import { encodeWav } from '@core/audio/wav';

/**
 * The shared frame of the sound generators: Play and Stop, the volume, and
 * a WAV file of the same sound.
 *
 * Each tool supplies one `make` function that builds its sound into a given
 * node of a given context. The live player calls it on an AudioContext; the
 * download calls the very same function on an OfflineAudioContext, so the
 * file is the sound the page plays and not a second implementation of it.
 *
 * Safety is decided here, once, for every generator: nothing plays until a
 * click, the volume starts low, every start and stop is a short fade (a hard
 * start clicks loudly), and Stop always works: it fades the voice's own
 * gain to silence before it stops the sources, so even a source that failed
 * to stop is no longer heard. Escape stops too.
 */

export interface Voice {
  stop(at: number): void;
  /** Follow a parameter change while playing. Without it the sound restarts. */
  retune?(): void;
}

export type MakeVoice = (ctx: BaseAudioContext, out: AudioNode, at: number, length: number | null) => Voice;

const FADE_S = 0.02;
const RATE = 44100;
/** Gain is volume squared, so the slider's middle is not already loud. */
const gainOf = (volume: number) => (volume / 100) ** 2;

const lengthLabel = (s: number) => (s < 60 ? `${s} seconds` : `${s / 60} minute${s === 60 ? '' : 's'}`);

export default function ToneShell(props: {
  tool: AnyToolKey;
  make: MakeVoice;
  /** Read in an effect: a change while playing retunes or restarts the voice. */
  params: () => unknown;
  /** Seconds, for a sound with a natural end (a sweep, a dialled number). */
  ends?: () => number | null;
  channels: 1 | 2;
  fileName: () => string;
  /** File lengths offered for a sound that runs until stopped, in seconds. */
  lengths?: readonly number[];
  /** Why Play is not possible right now, if it is not. */
  blocked?: () => string;
  /** While playing: seconds since the start. null once stopped. */
  onTime?: (elapsed: number | null) => void;
  children: JSX.Element;
}) {
  const [supported, setSupported] = createSignal(true);
  const [playing, setPlaying] = createSignal(false);
  const [volume, setVolume] = createSignal(30);
  const lengths = () => props.lengths ?? [10, 30, 60];
  const [fileLength, setFileLength] = createSignal(lengths()[0]!);
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal('');

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let current: { voice: Voice; env: GainNode; started: number } | null = null;
  let frame = 0;
  let endTimer: ReturnType<typeof setTimeout> | undefined;

  onMount(() => setSupported(evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported));

  function release(at: number) {
    const c = current;
    if (!c || !ctx) return;
    current = null;
    c.env.gain.cancelScheduledValues(at);
    c.env.gain.setValueAtTime(c.env.gain.value, at);
    c.env.gain.linearRampToValueAtTime(0, at + FADE_S);
    try {
      c.voice.stop(at + FADE_S + 0.01);
    } catch {
      // Already stopped; the fade above has silenced it either way.
    }
    setTimeout(() => c.env.disconnect(), (FADE_S + 0.1) * 1000);
  }

  function stop() {
    clearTimeout(endTimer);
    cancelAnimationFrame(frame);
    if (ctx) release(ctx.currentTime);
    setPlaying(false);
    props.onTime?.(null);
  }

  async function play() {
    setError('');
    if (props.blocked?.()) return;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = gainOf(volume());
        master.connect(ctx.destination);
      }
      await ctx.resume();
    } catch {
      setError('This browser would not start sound. Check that the tab is not muted, then try again.');
      return;
    }
    if (current) release(ctx.currentTime);
    const at = ctx.currentTime + 0.03;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(1, at + FADE_S);
    env.connect(master!);
    current = { voice: props.make(ctx, env, at, null), env, started: at };
    setPlaying(true);
    clearTimeout(endTimer);
    const ends = props.ends?.();
    if (ends != null) endTimer = setTimeout(stop, (ends + 0.1) * 1000);
    cancelAnimationFrame(frame);
    const tick = () => {
      if (!ctx || !current) return;
      props.onTime?.(Math.max(0, ctx.currentTime - current.started));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  createEffect(
    on(
      () => props.params(),
      () => {
        if (!current) return;
        if (current.voice.retune) current.voice.retune();
        else void play();
      },
      { defer: true },
    ),
  );

  createEffect(() => {
    const v = volume();
    if (ctx && master) master.gain.setTargetAtTime(gainOf(v), ctx.currentTime, 0.02);
  });

  onMount(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && playing()) stop();
    };
    window.addEventListener('keydown', key);
    onCleanup(() => window.removeEventListener('keydown', key));
  });

  onCleanup(() => {
    stop();
    void ctx?.close();
  });

  async function save() {
    setError('');
    if (props.blocked?.()) return;
    const seconds = props.ends?.() ?? fileLength();
    if (!seconds) return;
    setSaving(true);
    try {
      const frames = Math.ceil(seconds * RATE);
      const off = new OfflineAudioContext(props.channels, frames, RATE);
      const env = off.createGain();
      env.gain.setValueAtTime(0, 0);
      env.gain.linearRampToValueAtTime(1, FADE_S);
      env.gain.setValueAtTime(1, Math.max(FADE_S, seconds - FADE_S));
      env.gain.linearRampToValueAtTime(0, seconds);
      env.connect(off.destination);
      props.make(off, env, 0, seconds).stop(seconds);
      const rendered = await off.startRendering();
      const channels = Array.from({ length: rendered.numberOfChannels }, (_, c) => rendered.getChannelData(c));
      download(new Blob([encodeWav(channels, RATE) as BlobPart], { type: 'audio/wav' }), props.fileName());
    } catch {
      setError('The WAV file could not be made in this browser.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Show
      when={supported()}
      fallback={
        <p class="rounded border border-danger bg-danger-soft p-4 text-sm text-fg" role="alert">
          This browser has no Web Audio API, so it cannot make sound in the page. A current Chrome, Edge, Firefox or Safari can.
        </p>
      }
    >
      <div class="space-y-6">
        {props.children}

        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <div class="flex flex-wrap items-center gap-3">
            <Show
              when={playing()}
              fallback={
                <Button onClick={() => void play()} disabled={!!props.blocked?.()}>
                  Play
                </Button>
              }
            >
              <Button onClick={stop}>Stop</Button>
            </Show>
            <span class="text-sm text-muted" role="status">
              {playing() ? 'Playing. Stop, or press Escape.' : props.blocked?.() || 'Start quiet, then raise the volume.'}
            </span>
          </div>
          <RangeField id={`${props.tool}-volume`} label="Volume" value={volume()} min={0} max={100} unit="%" onChange={setVolume} />
        </div>

        <div class="flex flex-wrap items-end gap-3">
          <Show when={!props.ends}>
            <div class="w-40">
              <SelectField
                id={`${props.tool}-length`}
                label="File length"
                value={String(fileLength())}
                options={lengths().map((s) => ({ value: String(s), label: lengthLabel(s) }))}
                onChange={(v) => setFileLength(Number(v))}
              />
            </div>
          </Show>
          <GhostButton onClick={() => void save()} disabled={saving() || !!props.blocked?.()}>
            {saving() ? 'Making the file…' : 'Download WAV'}
          </GhostButton>
        </div>
        <p class="m-0 text-xs text-muted">
          The WAV is 16-bit, 44.1 kHz, at a fixed level that ignores the volume slider, with a short fade at each end.
        </p>
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>
      </div>
    </Show>
  );
}

/**
 * A one-of choice whose options wrap onto more lines on a narrow screen.
 * SegmentedControl stays on one line, which pushes the page sideways once the
 * labels are as long as "10 Hz, alpha" five times over.
 */
export function ChoiceGroup<T extends string>(props: {
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T | '';
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p class="mb-2 mt-0 text-sm font-medium">{props.label}</p>
      <div role="radiogroup" aria-label={props.label} class="flex flex-wrap gap-2">
        <For each={props.options}>
          {(o) => (
            <button
              type="button"
              role="radio"
              aria-checked={props.value === o.value}
              onClick={() => props.onChange(o.value)}
              class={`m-0 min-h-11 cursor-pointer appearance-none rounded border px-3.5 text-sm font-medium transition-colors ${
                props.value === o.value ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-transparent text-fg hover:bg-accent-soft'
              }`}
            >
              {o.label}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
