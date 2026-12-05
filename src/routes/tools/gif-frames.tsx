import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Downloads, ENGINE_NOTE, FilePicker, StatusLine, UNSUPPORTED, engineError, fileSize, useEngineSupported } from '../../components/VideoJobTool';
import { Preview } from '../previews/gif-frames';
import { useSeo } from '../../lib/seo';
import { useHoldWorkWhile } from '../../lib/work-guard';
import { runEngine } from '@core/video/ffmpeg';
import { readGifInfo, type GifInfo } from '@core/video/gif';
import { MAX_GIF_FRAMES_OUT, buildGifFramesArgs, frameStartTimes, gifFrameName } from '@core/video/gif-frames';
import { outputName } from '@core/video/audio';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { runOnce, workerOrNull } from '@core/workers/once';
import copy from '../../catalogue/gif-frames/copy';

/**
 * GIF Frame Extractor (English only; see src/catalogue).
 *
 * The frame count and delays are read from the GIF's headers the moment it is
 * picked (core/video/gif), so the visitor sees what they will get before the
 * engine loads. The engine then writes every frame, composited, as a PNG.
 */

interface Frame {
  url: string;
  name: string;
  bytes: number;
  at: number;
}

async function zipFrames(items: ZipItem[]): Promise<Blob> {
  const make = workerOrNull(() => new Worker(new URL('../../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
  const bytes = await runOnce<ZipItem[], Uint8Array>(make, items, { fallback: buildZip });
  return new Blob([bytes as BlobPart], { type: 'application/zip' });
}

export default function Tool() {
  useSeo('gif-frames', copy);
  const supported = useEngineSupported();
  const [gif, setGif] = createSignal<{ file: File; url: string; info: GifInfo } | null>(null);
  const [frames, setFrames] = createSignal<Frame[]>([]);
  const [zip, setZip] = createSignal<{ url: string; name: string; bytes: number } | null>(null);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const clearFrames = () => {
    for (const f of frames()) URL.revokeObjectURL(f.url);
    setFrames([]);
    const z = zip();
    if (z) URL.revokeObjectURL(z.url);
    setZip(null);
  };
  onCleanup(() => {
    clearFrames();
    const g = gif();
    if (g) URL.revokeObjectURL(g.url);
  });
  useHoldWorkWhile(() => gif() !== null);

  async function pick(file: File) {
    clearFrames();
    const old = gif();
    if (old) URL.revokeObjectURL(old.url);
    setGif(null);
    setError('');
    setStatus('');
    const info = readGifInfo(new Uint8Array(await file.arrayBuffer()));
    if (!info) {
      setError('This file is not a GIF that can be read. If it is a video or an animated WebP, the video tools handle those.');
      return;
    }
    if (info.frameCount > MAX_GIF_FRAMES_OUT) {
      setError(`This GIF has ${info.frameCount.toLocaleString('en')} frames. This tool extracts up to ${MAX_GIF_FRAMES_OUT.toLocaleString('en')}, because every frame becomes a full-size PNG held in this tab's memory.`);
      return;
    }
    setGif({ file, url: URL.createObjectURL(file), info });
  }

  async function extract() {
    const g = gif();
    if (!g || busy()) return;
    clearFrames();
    setError('');
    setBusy(true);
    setStatus(`Loading the engine. ${ENGINE_NOTE}`);
    try {
      const outs = await runEngine({
        files: [g.file],
        build: (inputs) => buildGifFramesArgs(inputs[0]!.name, g.info.frameCount),
        onReady: () => setStatus('Writing the frames.'),
      });
      const starts = frameStartTimes(g.info.delaysSec);
      const list = outs.map((o, i) => {
        const blob = new Blob([o.bytes as BlobPart], { type: 'image/png' });
        return { blob, frame: { url: URL.createObjectURL(blob), name: gifFrameName(g.file.name, i, outs.length), bytes: blob.size, at: starts[i] ?? 0 } };
      });
      setFrames(list.map((l) => l.frame));
      setStatus(`Zipping ${list.length} frames.`);
      const z = await zipFrames(list.map((l) => ({ path: l.frame.name, file: l.blob })));
      setZip({ url: URL.createObjectURL(z), name: outputName(g.file.name, '-frames', 'zip'), bytes: z.size });
      setStatus(`${list.length} frames saved as PNG, each the whole picture as it showed at that moment. Download them all, or any one below.`);
    } catch (err) {
      setStatus('');
      setError(engineError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gif-frames" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <FilePicker id="gif-frames-file" label="Choose a GIF" accept="image/gif" disabled={busy()} onFiles={(f) => void pick(f[0]!)} />
          <Show when={gif()}>
            {(g) => (
              <div class="space-y-4">
                <div class="flex flex-wrap items-center gap-4 rounded border border-border bg-surface p-3">
                  <img src={g().url} alt={`The GIF: ${g().file.name}`} class="max-h-32 max-w-40" />
                  <p class="m-0 text-sm text-fg">
                    {g().info.frameCount} {g().info.frameCount === 1 ? 'frame' : 'frames'}, {g().info.width} × {g().info.height}, {Number(g().info.durationSec.toFixed(2))} s per play
                    <span class="block text-xs text-muted">
                      {g().file.name}, {fileSize(g().file.size)}
                    </span>
                  </p>
                </div>
                <Button onClick={() => void extract()} disabled={busy()}>
                  {busy() ? 'Working…' : 'Extract frames'}
                </Button>
              </div>
            )}
          </Show>
          <StatusLine status={status()} error={error()} progress={0} busy={busy()} />
          <Show when={zip()}>{(z) => <Downloads files={[{ ...z(), label: 'all frames as ZIP' }]} />}</Show>
          <Show when={frames().length > 0}>
            <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4">
              <For each={frames()}>
                {(f, i) => (
                  <li class="space-y-1 rounded border border-border bg-surface p-2">
                    <div class="flex h-24 items-center justify-center">
                      <img src={f.url} alt={`Frame ${i() + 1}`} class="max-h-full max-w-full" style={{ 'image-rendering': 'pixelated' }} />
                    </div>
                    <a href={f.url} download={f.name} class="block text-xs text-accent underline">
                      Frame {i() + 1} at {Number(f.at.toFixed(2))} s
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
      </Show>
      <ToolContent route="gif-frames" copy={copy} />
    </main>
  );
}
