import { createEffect, createSignal, For, on, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { useSeo } from '../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { TOOL_CAPABILITIES } from '../lib/tool-capabilities';
import { useHoldWorkWhile } from '../lib/work-guard';
import { NothingToDoError, probeFile, runEngine, type EngineInput, type EngineOutput } from '@core/video/ffmpeg';
import { parseProbe, type MediaInfo } from '@core/video/probe';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';

/**
 * The shell for the English-only video tools that run one engine job: pick a
 * video, see it, choose, run, download.
 *
 * The file is probed as soon as it is picked rather than when the job runs.
 * That loads the engine a little earlier, but it is the only way to say before
 * the work starts what it will be (a copy that takes seconds, or a re-encode),
 * and the probe reads the stream table without decoding anything.
 */

export const fileSize = (n: number) =>
  n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

/** The engine tools all need what video-mute needs: wasm and a gzip decoder for the core. */
export function useEngineSupported(): () => boolean {
  const [ok, setOk] = createSignal(true);
  onMount(() => setOk(evaluate(TOOL_CAPABILITIES['video-mute'], detectCapabilities()).supported));
  return ok;
}

export const UNSUPPORTED =
  'This browser cannot run the video engine: it needs WebAssembly and DecompressionStream. A current Chrome, Edge, Firefox or Safari has both.';
export const ENGINE_NOTE = 'The first time, this loads the video engine (about 10 MB). The file stays on this device.';

export function engineError(err: unknown): string {
  if (err instanceof NothingToDoError) return err.message;
  return err instanceof Error ? `The video engine stopped: ${err.message}` : 'The video engine stopped without saying why.';
}

export interface VideoSource {
  file: File;
  name: string;
  bytes: number;
  /** An object URL for previews. Revoked when another file is picked. */
  url: string;
  info: MediaInfo;
}

export interface JobFile {
  blob: Blob;
  name: string;
  /** "MP4", "contact sheet": what the download button names. */
  label: string;
}

export interface JobResult {
  files: JobFile[];
  /** What happened, in a sentence, shown with the result. */
  note: string;
  show: 'video' | 'image' | 'none';
}

export interface Job {
  build: (inputs: readonly EngineInput[]) => string[];
  /** Seconds of output, for the progress bar. */
  duration?: number;
  finish: (outputs: EngineOutput[]) => JobResult | Promise<JobResult>;
}

export const field = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';
const pickerClass =
  'block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';

export function FilePicker(props: { id: string; label: string; accept: string; multiple?: boolean; disabled?: boolean; onFiles: (files: File[]) => void }) {
  return (
    <div>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="file"
        accept={props.accept}
        multiple={props.multiple}
        disabled={props.disabled}
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = '';
          if (files.length) props.onFiles(files);
        }}
        class={pickerClass}
      />
    </div>
  );
}

export function StatusLine(props: { status: string; error: string; progress: number; busy: boolean }) {
  return (
    <>
      <Show when={props.error}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {props.error}
        </p>
      </Show>
      <Show when={props.busy && props.progress > 0}>
        <div class="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div class="h-full bg-accent transition-all" style={{ width: `${Math.round(props.progress * 100)}%` }} />
        </div>
      </Show>
      <Show when={props.status}>
        <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
          {props.status}
        </p>
      </Show>
    </>
  );
}

export function Downloads(props: { files: { url: string; name: string; label: string; bytes: number }[] }) {
  return (
    <div class="flex flex-wrap gap-2">
      <For each={props.files}>
        {(f) => (
          <a
            href={f.url}
            download={f.name}
            class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline"
          >
            Download {f.label} ({fileSize(f.bytes)})
          </a>
        )}
      </For>
    </div>
  );
}

export interface VideoJobToolProps {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  /** Prefix for element ids on the page. */
  id: string;
  /** Replaces the plain player, for tools that draw on the picture. */
  stage?: (s: VideoSource) => JSX.Element;
  options?: (s: VideoSource) => JSX.Element;
  /** The button's words, and why it cannot run yet, if it cannot. */
  action: (s: VideoSource) => { label: string; blocked?: string };
  /** Changes whenever the choice does, so a result from the old choice is cleared. */
  choice?: () => unknown;
  job: (s: VideoSource) => Job;
  onSource?: (s: VideoSource) => void;
}

interface Shown {
  files: { url: string; name: string; label: string; bytes: number }[];
  show: JobResult['show'];
}

export default function VideoJobTool(props: VideoJobToolProps) {
  useSeo(props.tool, props.copy);
  const supported = useEngineSupported();
  const [source, setSource] = createSignal<VideoSource | null>(null);
  const [result, setResult] = createSignal<Shown | null>(null);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [progress, setProgress] = createSignal(0);
  const [busy, setBusy] = createSignal(false);
  let generation = 0;

  const clearResult = () => {
    for (const f of result()?.files ?? []) URL.revokeObjectURL(f.url);
    setResult(null);
  };
  onCleanup(() => {
    clearResult();
    const s = source();
    if (s) URL.revokeObjectURL(s.url);
  });
  useHoldWorkWhile(() => source() !== null);

  if (props.choice) {
    createEffect(
      on(props.choice, () => {
        if (!busy()) {
          clearResult();
          setStatus('');
        }
      }, { defer: true }),
    );
  }

  async function pick(file: File) {
    const mine = ++generation;
    clearResult();
    const old = source();
    if (old) URL.revokeObjectURL(old.url);
    setSource(null);
    setError('');
    setProgress(0);
    setStatus(`Reading ${file.name}. ${ENGINE_NOTE}`);
    setBusy(true);
    try {
      const info = parseProbe(await probeFile(file));
      if (mine !== generation) return;
      if (!info.video) {
        setStatus('');
        setError('No video track could be read from this file. It may be an audio file, damaged, or a format the engine does not know.');
        return;
      }
      const s: VideoSource = { file, name: file.name, bytes: file.size, url: URL.createObjectURL(file), info };
      setSource(s);
      props.onSource?.(s);
      setStatus('');
    } catch (err) {
      if (mine !== generation) return;
      setStatus('');
      setError(engineError(err));
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  async function run() {
    const s = source();
    if (!s || busy()) return;
    clearResult();
    setError('');
    setBusy(true);
    setProgress(0);
    setStatus(`Loading the video engine. ${ENGINE_NOTE}`);
    try {
      const job = props.job(s);
      const outs = await runEngine({
        files: [s.file],
        build: job.build,
        duration: job.duration,
        onReady: () => setStatus('Working. Keep this tab open; the work stops if it closes.'),
        onProgress: setProgress,
      });
      const done = await job.finish(outs);
      setResult({
        show: done.show,
        files: done.files.map((f) => ({ url: URL.createObjectURL(f.blob), name: f.name, label: f.label, bytes: f.blob.size })),
      });
      setStatus(done.note);
    } catch (err) {
      setStatus('');
      setError(engineError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <FilePicker id={`${props.id}-file`} label="Choose a video" accept="video/*,.mkv,.mov" disabled={busy()} onFiles={(f) => void pick(f[0]!)} />
          <Show when={source()}>
            {(s) => (
              <>
                <p class="-mt-4 text-xs text-muted">
                  {s().name}, {fileSize(s().bytes)}
                </p>
                {props.stage ? props.stage(s()) : <video src={s().url} controls class="max-h-80 w-full rounded border border-border bg-surface" />}
                {props.options?.(s())}
                {(() => {
                  const a = () => props.action(s());
                  return (
                    <div class="space-y-2">
                      <Button onClick={() => void run()} disabled={busy() || !!a().blocked}>
                        {busy() ? 'Working…' : a().label}
                      </Button>
                      <Show when={a().blocked}>
                        <p class="text-sm text-muted">{a().blocked}</p>
                      </Show>
                    </div>
                  );
                })()}
              </>
            )}
          </Show>
          <StatusLine status={status()} error={error()} progress={progress()} busy={busy()} />
          <Show when={result()}>
            {(r) => (
              <div class="space-y-3">
                <Downloads files={r().files} />
                <Show when={r().show === 'video'}>
                  <video src={r().files[0]!.url} controls class="max-h-80 w-full rounded border border-border bg-surface" />
                </Show>
                <Show when={r().show === 'image'}>
                  <img src={r().files[0]!.url} alt="The result" class="h-auto max-w-full rounded border border-border" />
                </Show>
              </div>
            )}
          </Show>
        </div>
      </Show>
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}
