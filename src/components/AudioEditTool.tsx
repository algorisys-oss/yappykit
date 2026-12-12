import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack, type Accessor, type JSX } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { useSeo } from '../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { useHoldWorkWhile } from '../lib/work-guard';
import { probeFile, runEngine, NothingToDoError, type EngineInput } from '@core/video/ffmpeg';
import { outputName, streamsFrom } from '@core/video/audio';
import {
  AudioJobError,
  FORMAT_ORDER,
  OUT_FORMATS,
  QUALITIES,
  durationFrom,
  engineOutput,
  formatFromName,
  formatSeconds,
  type OutFormat,
  type Quality,
} from '@core/audio/format';
import type { ToolCopy } from '../catalogue/types';
import type { AnyToolKey, RouteKey } from '../i18n/routes';

/**
 * The shell every audio edit shares: pick a file, hear it, choose the outcome,
 * run it in the engine, hear the result, download it.
 *
 * A tool supplies only its controls and a job: the filters that do the edit
 * (built from the file's stream table, since some edits need its sample rate)
 * and the length the result will have. ffmpeg.wasm runs in its own worker, so
 * the page stays responsive however long the file is. The pieces are exported
 * for the joiner, whose input is a list rather than one file.
 *
 * English only, like the other catalogue tools; the strings live here and in
 * each tool's copy.
 */

export interface AudioSource {
  file: File;
  name: string;
  bytes: number;
  duration: number;
  url: string;
  /** The original player's position, for "start here" buttons. */
  time: Accessor<number>;
}

export interface AudioJob {
  /** Added to the file name: "talk" becomes "talk-louder.mp3". */
  suffix: string;
  /** How long the result will be, or null when only the result can tell. */
  duration: number | null;
  /** The ffmpeg arguments for this input. Throw AudioJobError to refuse with a reason. */
  build: (input: EngineInput, out: { output: string; format: OutFormat; quality: Quality }) => string[];
}

export const formatSize = (n: number) =>
  n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

/** The browser reads most files' length at once; the engine reads the rest. */
export async function readAudioDuration(file: Blob): Promise<number> {
  const viaElement = await new Promise<number | null>((resolve) => {
    const a = document.createElement('audio');
    const url = URL.createObjectURL(file);
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      a.removeAttribute('src');
      resolve(d);
    };
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) && a.duration > 0 ? a.duration : null);
    a.onerror = () => done(null);
    a.src = url;
  });
  if (viaElement !== null) return viaElement;
  if (!(file instanceof File)) throw new Error('unreadable');
  const d = durationFrom(await probeFile(file));
  if (d === null || d <= 0) throw new Error('unreadable');
  return d;
}

const ENGINE_LOADING = 'Loading the audio engine. The first run downloads about 30 MB, once…';
const WORKING = 'Working…';
const READ_ERROR = 'This file could not be read as audio. It may be damaged, or in a format the engine does not know.';
const NO_SOUND = 'This file has no sound.';

export interface AudioResult {
  url: string;
  name: string;
  bytes: number;
  duration: number | null;
}

/** Runs one engine job and keeps its status, progress, error and result. */
export function useAudioRun() {
  const [result, setResult] = createSignal<AudioResult | null>(null);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [progress, setProgress] = createSignal(0);
  const [busy, setBusy] = createSignal(false);

  const clear = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
    setStatus('');
  };
  onCleanup(clear);

  async function run(o: {
    files: readonly File[];
    build: (inputs: readonly EngineInput[]) => string[];
    format: OutFormat;
    name: string;
    expected: number | null;
    /** For progress when the length is not known in advance. */
    progressOver: number;
  }) {
    clear();
    setError('');
    setBusy(true);
    setProgress(0);
    setStatus(ENGINE_LOADING);
    try {
      const outs = await runEngine({
        files: o.files,
        build: (inputs) => {
          inputs.forEach((input, i) => {
            if (streamsFrom(input.lines).audioCodec === null) {
              throw o.files.length > 1
                ? new AudioJobError(`"${o.files[i]!.name}" has no sound.`)
                : new NothingToDoError('no-audio');
            }
          });
          return o.build(inputs);
        },
        duration: o.progressOver,
        onReady: () => setStatus(WORKING),
        onProgress: setProgress,
      });
      const bytes = outs[0]!.bytes;
      const blob = new Blob([bytes as BlobPart], { type: OUT_FORMATS[o.format].mime });
      // What the file really holds, since an encoder can pad or a filter can
      // round; the expected length stands in when the browser cannot say.
      const measured = await readAudioDuration(blob).catch(() => null);
      setResult({ url: URL.createObjectURL(blob), name: o.name, bytes: bytes.byteLength, duration: measured ?? o.expected });
      setStatus('');
    } catch (err) {
      setStatus('');
      if (err instanceof NothingToDoError) setError(NO_SOUND);
      else if (err instanceof AudioJobError) setError(err.message);
      else setError(`This could not be finished: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return { result, status, error, progress, busy, run, clear };
}

export function AudioFileInput(props: { id: string; onFiles: (files: File[]) => void; disabled?: boolean; multiple?: boolean; label?: string }) {
  return (
    <div>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        {props.label ?? 'Audio file'}
      </label>
      <input
        id={props.id}
        type="file"
        accept="audio/*,video/*,.opus,.m4a,.flac"
        multiple={props.multiple}
        disabled={props.disabled}
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = '';
          if (files.length) props.onFiles(files);
        }}
        class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
      />
      <p class="mt-1 text-xs text-muted">MP3, M4A, WAV, FLAC, OGG, Opus, or a video's soundtrack. It is opened in this tab and is not uploaded.</p>
    </div>
  );
}

/**
 * Outcome presets as chips that wrap. SegmentedControl is one unbroken row,
 * which is right for three short words and too wide on a phone for a row of
 * "Twice as loud"-sized labels.
 */
export function Choice<T extends string>(props: {
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <span class="mb-2 block text-sm font-medium">{props.label}</span>
      <div role="radiogroup" aria-label={props.label} class="flex flex-wrap gap-2">
        <For each={props.options}>
          {(opt) => {
            const on = () => props.value === opt.value;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on()}
                onClick={() => props.onChange(opt.value)}
                class={`m-0 inline-flex min-h-11 cursor-pointer appearance-none items-center rounded border px-3 text-sm font-medium transition-colors ${
                  on() ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-transparent text-fg hover:bg-accent-soft'
                }`}
              >
                {opt.label}
              </button>
            );
          }}
        </For>
      </div>
    </div>
  );
}

export function FormatChoice(props: {
  format: OutFormat;
  quality: Quality;
  onFormat: (f: OutFormat) => void;
  onQuality: (q: Quality) => void;
  /** The formats on offer; all of FORMAT_ORDER by default. */
  formats?: readonly OutFormat[];
}) {
  return (
    <div class="flex flex-wrap gap-6">
      <div>
        <span class="mb-2 block text-sm font-medium">Save as</span>
        <SegmentedControl
          aria-label="Save as"
          options={(props.formats ?? FORMAT_ORDER).map((f) => ({ value: f, label: OUT_FORMATS[f].label }))}
          value={props.format}
          onChange={props.onFormat}
        />
      </div>
      <Show
        when={props.format !== 'wav'}
        fallback={<p class="m-0 max-w-60 self-end text-xs text-muted">WAV is uncompressed: no quality is lost, and the file is about ten times the size of an MP3.</p>}
      >
        <div>
          <span class="mb-2 block text-sm font-medium">Quality</span>
          <SegmentedControl aria-label="Quality" options={QUALITIES} value={props.quality} onChange={props.onQuality} />
        </div>
      </Show>
    </div>
  );
}

export function AudioRunStatus(props: { run: ReturnType<typeof useAudioRun> }) {
  return (
    <>
      <Show when={props.run.error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {props.run.error()}
        </p>
      </Show>
      <Show when={props.run.busy() && props.run.progress() > 0}>
        <div class="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div class="h-full bg-accent transition-all" style={{ width: `${Math.round(props.run.progress() * 100)}%` }} />
        </div>
      </Show>
      <Show when={props.run.status()}>
        <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
          {props.run.status()}
        </p>
      </Show>
      <Show when={props.run.result()}>
        {(r) => (
          <div class="space-y-3 rounded border border-border bg-surface p-4">
            <p class="m-0 text-sm text-fg">
              Result: <strong>{r().duration === null ? 'length unknown' : formatSeconds(r().duration!)}</strong>, {formatSize(r().bytes)}{' '}
              <span class="text-muted">({r().name})</span>
            </p>
            <audio src={r().url} controls aria-label="Result" class="w-full" />
            <a
              href={r().url}
              download={r().name}
              class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline"
            >
              Download result
            </a>
          </div>
        )}
      </Show>
    </>
  );
}

/** Holds the capability check, so each page shows the same honest refusal. */
export function useAudioSupport(key: AnyToolKey) {
  const [supported, setSupported] = createSignal(true);
  onMount(() => setSupported(evaluate(capabilitiesFor(key), detectCapabilities()).supported));
  return supported;
}

export const UNSUPPORTED =
  'This browser cannot run the audio engine: it needs WebAssembly and DecompressionStream. A current Chrome, Edge, Firefox or Safari has both.';

export default function AudioEditTool(props: {
  /** The tool's catalogue key. A string because a page is written before its key joins the registry. */
  tool: string;
  copy: ToolCopy;
  preview: () => JSX.Element;
  /** The button's words, e.g. "Trim". */
  action: string;
  controls?: (src: AudioSource) => JSX.Element;
  /** The edit for these settings, or the reason it cannot run yet. */
  job: (src: AudioSource) => AudioJob | string;
  /** The format offered first; the input's own by default. */
  defaultFormat?: (fileName: string) => OutFormat;
  /** Limits "Save as" to these, e.g. the ringtone formats. The first is the default. */
  formats?: readonly OutFormat[];
}) {
  const key = props.tool as AnyToolKey;
  useSeo(props.tool as RouteKey, props.copy);
  const supported = useAudioSupport(key);
  const run = useAudioRun();

  const [source, setSource] = createSignal<AudioSource | null>(null);
  const [time, setTime] = createSignal(0);
  const [format, setFormat] = createSignal<OutFormat>('mp3');
  const [quality, setQuality] = createSignal<Quality>('music');
  const [readError, setReadError] = createSignal('');
  let pick = 0;

  const dropSource = () => {
    const s = source();
    if (s) URL.revokeObjectURL(s.url);
    setSource(null);
  };
  onCleanup(dropSource);
  useHoldWorkWhile(() => source() !== null);

  async function open(file: File) {
    const mine = ++pick;
    run.clear();
    dropSource();
    setReadError('');
    try {
      const duration = await readAudioDuration(file);
      if (mine !== pick) return;
      setTime(0);
      setFormat(props.defaultFormat ? props.defaultFormat(file.name) : props.formats ? props.formats[0]! : formatFromName(file.name));
      setSource({ file, name: file.name, bytes: file.size, duration, url: URL.createObjectURL(file), time });
    } catch {
      if (mine === pick) setReadError(READ_ERROR);
    }
  }

  const job = createMemo(() => {
    const s = source();
    return s ? props.job(s) : null;
  });
  // A result made with other settings would download as if it were this one.
  createEffect(on([job, format, quality], () => run.clear(), { defer: true }));

  function go() {
    const s = source();
    const j = job();
    if (!s || !j || typeof j === 'string') return;
    const f = format();
    const output = engineOutput(f);
    void run.run({
      files: [s.file],
      build: (inputs) => j.build(inputs[0]!, { output, format: f, quality: quality() }),
      format: f,
      name: outputName(s.name, j.suffix, OUT_FORMATS[f].ext),
      expected: j.duration,
      progressOver: j.duration ?? s.duration,
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={key} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <AudioFileInput id={`${props.tool}-file`} onFiles={(f) => void open(f[0]!)} disabled={run.busy()} />
          <Show when={readError()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {readError()}
            </p>
          </Show>

          <Show when={source()} keyed>
            {(s) => (
              <>
                <div class="space-y-2">
                  <p class="m-0 text-xs text-muted">
                    {s.name}, {formatSize(s.bytes)}, {formatSeconds(s.duration)}
                  </p>
                  <audio src={s.url} controls aria-label="Original" class="w-full" onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
                </div>

                {/* Built once per file: a control's own signals must not rebuild the whole panel. */}
                {untrack(() => props.controls?.(s))}

                <FormatChoice format={format()} quality={quality()} onFormat={setFormat} onQuality={setQuality} formats={props.formats} />

                <div class="flex flex-wrap items-center gap-3">
                  <Button onClick={go} disabled={run.busy() || typeof job() === 'string'}>
                    {run.busy() ? WORKING : props.action}
                  </Button>
                  <Show when={job()}>
                    {(j) => (
                      <span class="text-sm text-muted">
                        {typeof j() === 'string'
                          ? (j() as string)
                          : (j() as AudioJob).duration === null
                            ? 'The new length depends on what is removed.'
                            : `The result will last ${formatSeconds((j() as AudioJob).duration!)}.`}
                      </span>
                    )}
                  </Show>
                </div>
              </>
            )}
          </Show>

          <AudioRunStatus run={run} />
        </div>
      </Show>
      <ToolContent route={key} copy={props.copy} />
    </main>
  );
}
