import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { GhostButton } from '../../components/DesignControls';
import { Downloads, ENGINE_NOTE, FilePicker, StatusLine, UNSUPPORTED, engineError, useEngineSupported } from '../../components/VideoJobTool';
import { Preview } from '../previews/gif-maker';
import { useSeo } from '../../lib/seo';
import { useHoldWorkWhile } from '../../lib/work-guard';
import { runEngine } from '@core/video/ffmpeg';
import { GIF_DELAYS, GIF_SIZES, MAX_GIF_FRAMES, buildGifMakerArgs, gifCanvas, type GifLoop, type GifSizeId } from '@core/video/gif-maker';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/gif-maker/copy';

/**
 * GIF Maker (English only; see src/catalogue).
 *
 * The pictures are shown with <img> to read their size and to reorder them;
 * the engine does the fitting, the palette and the encode, all in one run.
 */

interface Item {
  id: number;
  file: File;
  url: string;
  width: number;
  height: number;
}

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';
const LOOPS: { value: GifLoop; label: string }[] = [
  { value: 'forever', label: 'Forever' },
  { value: 'three', label: '3 times' },
  { value: 'once', label: 'Once' },
];
type DelayId = `${(typeof GIF_DELAYS)[number]}`;
const DELAYS = GIF_DELAYS.map((d) => ({ value: `${d}` as DelayId, label: `${d} s` }));
const seconds = (n: number) => `${Number(n.toFixed(2))} s`;

function readSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('unreadable'));
    img.src = url;
  });
}

export default function Tool() {
  useSeo('gif-maker', copy);
  const supported = useEngineSupported();
  const [items, setItems] = createSignal<Item[]>([]);
  const [size, setSize] = createSignal<GifSizeId>('medium');
  const [delay, setDelay] = createSignal<DelayId>('0.5');
  const [loop, setLoop] = createSignal<GifLoop>('forever');
  const [result, setResult] = createSignal<{ url: string; name: string; bytes: number } | null>(null);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  let nextId = 0;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
    setStatus('');
  };
  onCleanup(() => {
    clearResult();
    for (const i of items()) URL.revokeObjectURL(i.url);
  });
  useHoldWorkWhile(() => items().length > 0);

  async function add(files: File[]) {
    setError('');
    clearResult();
    const room = MAX_GIF_FRAMES - items().length;
    const skipped: string[] = [];
    for (const file of files.slice(0, Math.max(0, room))) {
      const url = URL.createObjectURL(file);
      try {
        const s = await readSize(url);
        setItems((list) => [...list, { id: nextId++, file, url, ...s }]);
      } catch {
        URL.revokeObjectURL(url);
        skipped.push(file.name);
      }
    }
    const messages: string[] = [];
    if (skipped.length) messages.push(`${skipped.join(', ')} could not be read as a picture. PNG, JPEG, WebP, GIF and BMP work.`);
    if (files.length > room) messages.push(`A GIF here holds up to ${MAX_GIF_FRAMES} pictures; the rest were left out.`);
    setError(messages.join(' '));
  }

  function move(index: number, by: number) {
    clearResult();
    setItems((list) => {
      const next = [...list];
      const [it] = next.splice(index, 1);
      next.splice(index + by, 0, it!);
      return next;
    });
  }

  function remove(index: number) {
    clearResult();
    setItems((list) => {
      URL.revokeObjectURL(list[index]!.url);
      return list.filter((_, i) => i !== index);
    });
  }

  const canvas = () => {
    const first = items()[0];
    return first ? gifCanvas(first, GIF_SIZES.find((s) => s.id === size())!.long) : null;
  };

  async function make() {
    const list = items();
    const c = canvas();
    if (list.length < 2 || !c || busy()) return;
    clearResult();
    setBusy(true);
    setStatus(`Loading the GIF engine. ${ENGINE_NOTE}`);
    try {
      const outs = await runEngine({
        files: list.map((i) => i.file),
        build: (inputs) => buildGifMakerArgs({ inputs: inputs.map((i) => i.name), canvas: c, delaySec: Number(delay()), loop: loop() }),
        onReady: () => setStatus('Working. Keep this tab open; the work stops if it closes.'),
      });
      const bytes = outs[0]!.bytes;
      setResult({ url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/gif' })), name: outputName(list[0]!.file.name, '', 'gif'), bytes: bytes.byteLength });
      setStatus(`Made a ${c.width} × ${c.height} GIF of ${list.length} pictures, ${seconds(list.length * Number(delay()))} long.`);
    } catch (err) {
      setStatus('');
      setError(engineError(err));
    } finally {
      setBusy(false);
    }
  }

  const control =
    'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-transparent px-2 text-sm text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gif-maker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <FilePicker id="gif-maker-files" label="Add pictures" accept={ACCEPT} multiple disabled={busy()} onFiles={(f) => void add(f)} />

          <Show when={items().length > 0}>
            <ol class="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4">
              <For each={items()}>
                {(it, i) => (
                  <li class="space-y-1 rounded border border-border bg-surface p-2">
                    <div class="flex h-24 items-center justify-center">
                      <img src={it.url} alt={`Picture ${i() + 1}: ${it.file.name}`} class="max-h-full max-w-full" />
                    </div>
                    <p class="m-0 truncate text-xs text-muted" title={it.file.name}>
                      {i() + 1}. {it.file.name}
                    </p>
                    <div class="flex gap-1">
                      <button type="button" class={control} aria-label={`Move picture ${i() + 1} earlier`} disabled={busy() || i() === 0} onClick={() => move(i(), -1)}>
                        ←
                      </button>
                      <button type="button" class={control} aria-label={`Move picture ${i() + 1} later`} disabled={busy() || i() === items().length - 1} onClick={() => move(i(), 1)}>
                        →
                      </button>
                      <button type="button" class={control} aria-label={`Remove picture ${i() + 1}`} disabled={busy()} onClick={() => remove(i())}>
                        ✕
                      </button>
                    </div>
                  </li>
                )}
              </For>
            </ol>

            <div class="space-y-4">
              <div>
                <p class="mb-2 text-sm font-medium">Each picture shows for</p>
                <SegmentedControl aria-label="Each picture shows for" options={DELAYS} value={delay()} onChange={(v) => { clearResult(); setDelay(v); }} />
              </div>
              <div>
                <p class="mb-2 text-sm font-medium">Size</p>
                <SegmentedControl aria-label="Size" options={GIF_SIZES.map((s) => ({ value: s.id, label: s.label }))} value={size()} onChange={(v) => { clearResult(); setSize(v); }} />
              </div>
              <div>
                <p class="mb-2 text-sm font-medium">Play</p>
                <SegmentedControl aria-label="Play" options={LOOPS} value={loop()} onChange={(v) => { clearResult(); setLoop(v); }} />
              </div>
              <Show when={canvas()}>
                {(c) => (
                  <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                    {items().length} {items().length === 1 ? 'picture' : 'pictures'} × {delay()} s = {seconds(items().length * Number(delay()))}, at{' '}
                    <strong>{c().width} × {c().height}</strong>
                    <span class="text-muted"> (the first picture's shape; others are fitted inside it on white)</span>
                  </p>
                )}
              </Show>
              <div class="flex flex-wrap items-center gap-2">
                <Button onClick={() => void make()} disabled={busy() || items().length < 2}>
                  {busy() ? 'Working…' : 'Make GIF'}
                </Button>
                <GhostButton onClick={() => { clearResult(); for (const it of items()) URL.revokeObjectURL(it.url); setItems([]); }} disabled={busy()}>
                  Start over
                </GhostButton>
              </div>
              <Show when={items().length === 1}>
                <p class="text-sm text-muted">Add at least one more picture; a GIF of one picture does not move.</p>
              </Show>
            </div>
          </Show>

          <StatusLine status={status()} error={error()} progress={0} busy={busy()} />
          <Show when={result()}>
            {(r) => (
              <div class="space-y-3">
                <Downloads files={[{ url: r().url, name: r().name, label: 'GIF', bytes: r().bytes }]} />
                <img src={r().url} alt="The finished GIF" class="h-auto max-w-full rounded border border-border" />
              </div>
            )}
          </Show>
        </div>
      </Show>
      <ToolContent route="gif-maker" copy={copy} />
    </main>
  );
}
