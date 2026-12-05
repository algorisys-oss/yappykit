import { createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import AudioFilePicker, { baseName, channelCopies, type LoadedAudio } from '../../components/AudioFilePicker';
import { GhostButton, download } from '../../components/DesignControls';
import { css, fitCanvas, readTheme, savePng, useRedraw } from '../../components/audioCanvas';
import { Preview } from '../previews/audio-waveform';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import { bucketPeaks, columnPeaks, visibleRange, type Peaks } from '@core/audio/peaks';
import { formatSeconds } from '@core/audio/analyze';
import type { PeaksRequest } from '@core/audio/peaks.worker';
import copy from '../../catalogue/audio-waveform/copy';

/**
 * Audio Waveform (English only; see src/catalogue).
 *
 * The worker reduces each channel to min/max buckets once. Every zoom step
 * then folds only the buckets on screen, or the raw samples once few enough
 * are on screen, so zooming stays instant on an hour-long file.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/audio/peaks.worker.ts', import.meta.url), { type: 'module' }));
const BUCKET = 256;
const HEIGHT = 260;
const AXIS = 22;

export default function Tool() {
  useSeo('audio-waveform', copy);
  const [audio, setAudio] = createSignal<LoadedAudio | null>(null);
  const [peaks, setPeaks] = createSignal<Peaks[] | null>(null);
  const [zoom, setZoom] = createSignal(1);
  const [position, setPosition] = createSignal(0.5);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let canvas: HTMLCanvasElement | undefined;
  let generation = 0;

  async function load(a: LoadedAudio) {
    const mine = ++generation;
    setAudio(a);
    setPeaks(null);
    setZoom(1);
    setPosition(0.5);
    setError('');
    setBusy(true);
    const channels = channelCopies(a.buffer);
    try {
      const p = await runOnce<PeaksRequest, Peaks[]>(makeWorker, { channels, size: BUCKET }, {
        transfer: channels.map((c) => c.buffer as ArrayBuffer),
        fallback: (r) => r.channels.map((c) => bucketPeaks(c, r.size)),
      });
      if (mine !== generation) return;
      setPeaks(p);
      draw();
    } catch {
      if (mine === generation) setError('The file decoded, but drawing it failed. It may be too long for this tab’s memory.');
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  const frames = () => audio()?.buffer.length ?? 0;
  /** Deepest zoom: about 8 samples across the whole width. */
  const maxZoom = () => Math.max(1, frames() / 8 / Math.max(1, canvas?.clientWidth ?? 800));
  const range = () => visibleRange(frames(), zoom(), position());
  const seconds = (f: number) => f / (audio()?.buffer.sampleRate ?? 1);

  function draw() {
    const a = audio();
    const p = peaks();
    if (!canvas || !a || !p) return;
    const { w, h, dpr } = fitCanvas(canvas, HEIGHT);
    const g = canvas.getContext('2d')!;
    const t = readTheme();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = css(t.bg);
    g.fillRect(0, 0, w, h);

    const { start, end } = range();
    const cols = Math.round(w * dpr);
    const lanes = a.buffer.numberOfChannels;
    const laneH = (h - AXIS) / lanes;
    const raw = (end - start) / cols < BUCKET * 4;
    for (let c = 0; c < lanes; c++) {
      const col = raw
        ? (() => {
            const x = a.buffer.getChannelData(c);
            return columnPeaks(x, x, start, end, cols);
          })()
        : columnPeaks(p[c]!.min, p[c]!.max, start / BUCKET, end / BUCKET, cols);
      const mid = laneH * c + laneH / 2;
      const amp = laneH / 2 - 4;
      g.fillStyle = css(t.border);
      g.fillRect(0, mid, w, 1 / dpr);
      g.fillStyle = css(t.primary);
      for (let i = 0; i < cols; i++) {
        const y0 = mid - col.max[i]! * amp;
        const y1 = mid - col.min[i]! * amp;
        g.fillRect(i / dpr, y0, 1 / dpr, Math.max(1 / dpr, y1 - y0));
      }
      if (lanes === 2) {
        g.fillStyle = css(t.muted);
        g.font = '11px ui-sans-serif, system-ui, sans-serif';
        g.fillText(c === 0 ? 'Left' : 'Right', 6, laneH * c + 14);
      }
    }

    // Time axis: about one label per 120 px, at round steps.
    g.fillStyle = css(t.border);
    g.fillRect(0, h - AXIS, w, 1 / dpr);
    const span = seconds(end - start);
    const raw10 = span / Math.max(1, Math.floor(w / 120));
    const mag = 10 ** Math.floor(Math.log10(raw10));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw10) ?? 10 * mag;
    g.fillStyle = css(t.muted);
    g.font = '11px ui-monospace, monospace';
    g.textBaseline = 'middle';
    const t0 = seconds(start);
    for (let s = Math.ceil(t0 / step) * step; s <= t0 + span + 1e-9; s += step) {
      const x = ((s - t0) / span) * w;
      g.fillRect(x, h - AXIS, 1 / dpr, 4);
      const label = step < 0.01 ? s.toFixed(3) : step < 1 ? s.toFixed(2) : s < 60 ? s.toFixed(0) : formatSeconds(s);
      const tw = g.measureText(label).width;
      g.fillText(label, Math.min(w - tw - 2, Math.max(2, x - tw / 2)), h - AXIS / 2 + 1);
    }
  }

  useRedraw(() => canvas, draw);

  function zoomBy(f: number) {
    setZoom((z) => Math.min(maxZoom(), Math.max(1, z * f)));
    draw();
  }

  async function save() {
    const a = audio();
    if (!canvas || !a) return;
    try {
      await savePng(canvas, `${baseName(a.name)}-waveform.png`, download);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'This picture could not be saved.');
    }
  }

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="audio-waveform" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <AudioFilePicker tool="audio-waveform" id="audio-waveform-file" onLoad={(a) => void load(a)} busy={busy()}>
          <Show when={busy()}>
            <p class="text-sm text-muted" role="status">Reading the waveform…</p>
          </Show>
          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
          </Show>
          <div class={peaks() ? 'space-y-3' : 'hidden'}>
            <div class="flex flex-wrap items-center gap-2">
              <GhostButton onClick={() => zoomBy(2)} disabled={zoom() >= maxZoom()}>Zoom in</GhostButton>
              <GhostButton onClick={() => zoomBy(0.5)} disabled={zoom() <= 1}>Zoom out</GhostButton>
              <GhostButton
                onClick={() => {
                  setZoom(1);
                  draw();
                }}
                disabled={zoom() <= 1}
              >
                Whole file
              </GhostButton>
              <span class="text-sm text-muted" role="status">
                Showing {formatSeconds(seconds(range().start))} to {formatSeconds(seconds(range().end))}
              </span>
            </div>
            <canvas
              ref={canvas}
              class="block w-full rounded border border-border"
              role="img"
              aria-label="Waveform of the audio file"
              onWheel={(e) => {
                if (!e.ctrlKey && !e.metaKey) return;
                e.preventDefault();
                zoomBy(e.deltaY < 0 ? 1.25 : 0.8);
              }}
            />
            <Show when={zoom() > 1}>
              <div>
                <label class="mb-1 block text-sm font-medium" for="audio-waveform-position">
                  Position
                </label>
                <input
                  id="audio-waveform-position"
                  type="range"
                  min="0"
                  max="1000"
                  value={Math.round(position() * 1000)}
                  onInput={(e) => {
                    setPosition(Number(e.currentTarget.value) / 1000);
                    draw();
                  }}
                  class="box-border w-full accent-[var(--zen-color-primary)]"
                />
              </div>
            </Show>
            <p class="m-0 text-xs text-muted">Ctrl or Cmd with the mouse wheel zooms too. The PNG is the view as shown, in the current theme.</p>
            <Button onClick={() => void save()}>Download PNG</Button>
          </div>
        </AudioFilePicker>
      </div>
      <ToolContent route="audio-waveform" copy={copy} />
    </main>
  );
}
