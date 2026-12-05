import { createEffect, createSignal, For, on, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useHoldWorkWhile } from '../../lib/work-guard';
import {
  AudioFileInput,
  AudioRunStatus,
  Choice,
  FormatChoice,
  UNSUPPORTED,
  formatSize,
  readAudioDuration,
  useAudioRun,
  useAudioSupport,
} from '../../components/AudioEditTool';
import { Preview } from '../previews/audio-joiner';
import copy from '../../catalogue/audio-joiner/copy';
import { engineOutput, formatFromName, formatSeconds, OUT_FORMATS, type OutFormat, type Quality } from '@core/audio/format';
import { buildJoinArgs, joinDuration } from '@core/audio/join';
import { outputName } from '@core/video/audio';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

/**
 * Audio Joiner (English only; see src/catalogue).
 *
 * The audio edit shell's pieces around a list instead of one file. Files of
 * any mix of formats, rates and channel counts join, video soundtracks
 * included; the engine brings them to one rate and layout first.
 */
const KEY = 'audio-joiner';

interface Item {
  id: number;
  file: File;
  duration: number;
}

const GAPS = [
  { value: '0', label: 'No gap' },
  { value: '0.5', label: 'Half a second' },
  { value: '1', label: 'One second' },
  { value: '2', label: 'Two seconds' },
] as const;
type Gap = (typeof GAPS)[number]['value'];

export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const supported = useAudioSupport(KEY as AnyToolKey);
  const run = useAudioRun();
  const [items, setItems] = createSignal<Item[]>([]);
  const [gap, setGap] = createSignal<Gap>('0');
  const [format, setFormat] = createSignal<OutFormat>('mp3');
  const [quality, setQuality] = createSignal<Quality>('music');
  const [readError, setReadError] = createSignal('');
  let nextId = 0;

  useHoldWorkWhile(() => items().length > 0);
  createEffect(on([items, gap, format, quality], () => run.clear(), { defer: true }));

  async function add(files: File[]) {
    setReadError('');
    const bad: string[] = [];
    for (const file of files) {
      try {
        const duration = await readAudioDuration(file);
        if (items().length === 0) setFormat(formatFromName(file.name));
        setItems([...items(), { id: nextId++, file, duration }]);
      } catch {
        bad.push(file.name);
      }
    }
    if (bad.length) setReadError(`${bad.map((b) => `"${b}"`).join(', ')} could not be read as audio, so ${bad.length === 1 ? 'it was' : 'they were'} left out.`);
  }

  const move = (i: number, by: number) => {
    const list = [...items()];
    const [it] = list.splice(i, 1);
    list.splice(i + by, 0, it!);
    setItems(list);
  };
  const total = () => joinDuration(items().map((i) => i.duration), Number(gap()));

  function join() {
    const list = items();
    if (list.length < 2) return;
    const f = format();
    const output = engineOutput(f);
    void run.run({
      files: list.map((i) => i.file),
      build: (inputs) => buildJoinArgs(inputs, { output, format: f, quality: quality(), gap: Number(gap()), labels: list.map((i) => i.file.name) }),
      format: f,
      name: outputName(list[0]!.file.name, '-joined', OUT_FORMATS[f].ext),
      expected: total(),
      progressOver: total(),
    });
  }

  const small = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-transparent px-2 text-sm text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <AudioFileInput id="audio-joiner-file" label="Audio files" multiple onFiles={(f) => void add(f)} disabled={run.busy()} />
          <Show when={readError()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {readError()}
            </p>
          </Show>

          <Show when={items().length > 0}>
            <ol class="m-0 list-none space-y-2 p-0" aria-label="Files to join, in order">
              <For each={items()}>
                {(it, i) => (
                  <li class="flex items-center gap-2 rounded border border-border bg-surface p-2">
                    <span class="w-6 shrink-0 text-center text-sm text-muted">{i() + 1}</span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm text-fg">{it.file.name}</span>
                      <span class="block text-xs text-muted">
                        {formatSeconds(it.duration)}, {formatSize(it.file.size)}
                      </span>
                    </span>
                    <button type="button" class={small} aria-label={`Move ${it.file.name} up`} disabled={i() === 0 || run.busy()} onClick={() => move(i(), -1)}>
                      ↑
                    </button>
                    <button type="button" class={small} aria-label={`Move ${it.file.name} down`} disabled={i() === items().length - 1 || run.busy()} onClick={() => move(i(), 1)}>
                      ↓
                    </button>
                    <button type="button" class={small} aria-label={`Remove ${it.file.name}`} disabled={run.busy()} onClick={() => setItems(items().filter((x) => x.id !== it.id))}>
                      ×
                    </button>
                  </li>
                )}
              </For>
            </ol>

            <Choice label="Pause between files" options={GAPS} value={gap()} onChange={setGap} />
            <FormatChoice format={format()} quality={quality()} onFormat={setFormat} onQuality={setQuality} />

            <div class="flex flex-wrap items-center gap-3">
              <Button onClick={join} disabled={run.busy() || items().length < 2}>
                {run.busy() ? 'Working…' : 'Join'}
              </Button>
              <span class="text-sm text-muted">
                {items().length < 2 ? 'Add at least one more file.' : `${items().length} files, ${formatSeconds(total())} in all.`}
              </span>
            </div>
          </Show>

          <AudioRunStatus run={run} />
        </div>
      </Show>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
