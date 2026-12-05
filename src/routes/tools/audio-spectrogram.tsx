import { createSignal, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import AudioFilePicker, { baseName, channelCopies, type LoadedAudio } from '../../components/AudioFilePicker';
import { download } from '../../components/DesignControls';
import { css, fitCanvas, readTheme, savePng, useRedraw, type Rgb } from '../../components/audioCanvas';
import { Preview } from '../previews/audio-spectrogram';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import { rowToBin, spectrogram, type Spectrogram } from '@core/audio/spectrum';
import { formatSeconds } from '@core/audio/analyze';
import { formatHz } from '@core/audio/notes';
import type { SpectrogramRequest } from '@core/audio/spectrogram.worker';
import copy from '../../catalogue/audio-spectrogram/copy';

/**
 * Audio Spectrogram (English only; see src/catalogue).
 *
 * The worker returns levels in dB; the colours are applied here at draw time
 * from the theme, so the same analysis redraws for light and dark without
 * running the FFTs again.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/audio/spectrogram.worker.ts', import.meta.url), { type: 'module' }));
const COLUMNS = 1200;
const HEIGHT = 320;
const LEFT = 64;
const BOTTOM = 22;
/** The quietest level given any colour; below it is background. */
const RANGE_DB = 90;

type Detail = 'time' | 'balanced' | 'pitch';
const FFT: Record<Detail, number> = { time: 512, balanced: 2048, pitch: 8192 };
type Scale = 'linear' | 'log';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export default function Tool() {
  useSeo('audio-spectrogram', copy);
  const [audio, setAudio] = createSignal<LoadedAudio | null>(null);
  const [spec, setSpec] = createSignal<Spectrogram | null>(null);
  const [detail, setDetail] = createSignal<Detail>('balanced');
  const [scale, setScale] = createSignal<Scale>('linear');
  const [hover, setHover] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let canvas: HTMLCanvasElement | undefined;
  let generation = 0;

  async function analyse() {
    const a = audio();
    if (!a) return;
    const mine = ++generation;
    setError('');
    setBusy(true);
    const channels = channelCopies(a.buffer);
    try {
      const s = await runOnce<SpectrogramRequest, Spectrogram>(
        makeWorker,
        { channels, sampleRate: a.buffer.sampleRate, fftSize: FFT[detail()], columns: Math.min(COLUMNS, Math.max(1, Math.floor(a.buffer.length / 64))) },
        {
          transfer: channels.map((c) => c.buffer as ArrayBuffer),
          fallback: (r) => spectrogram(r.channels, r.sampleRate, { fftSize: r.fftSize, columns: r.columns }),
        },
      );
      if (mine !== generation) return;
      setSpec(s);
      draw();
    } catch {
      if (mine === generation) setError('The file decoded, but analysing it failed. It may be too long for this tab’s memory.');
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  const duration = () => {
    const a = audio();
    return a ? a.buffer.length / a.buffer.sampleRate : 0;
  };

  function draw() {
    const s = spec();
    if (!canvas || !s) return;
    const { w, h, dpr } = fitCanvas(canvas, HEIGHT);
    const g = canvas.getContext('2d')!;
    const t = readTheme();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = css(t.bg);
    g.fillRect(0, 0, canvas.width, canvas.height);

    // The picture, pixel by pixel, in device pixels.
    const px = Math.round(LEFT * dpr);
    const pw = Math.max(1, canvas.width - px);
    const ph = Math.max(1, Math.round((h - BOTTOM) * dpr));
    const img = g.createImageData(pw, ph);
    let top = -Infinity;
    for (let i = 0; i < s.data.length; i++) if (s.data[i]! > top) top = s.data[i]!;
    const ramp: Rgb[] = Array.from({ length: 256 }, (_, i) => {
      const v = i / 255;
      return v < 0.6 ? mix(t.bg, t.primary, v / 0.6) : mix(t.primary, t.fg, (v - 0.6) / 0.4);
    });
    const rowBin = Array.from({ length: ph }, (_, r) => Math.min(s.bins - 1, Math.round(rowToBin(r, ph, scale(), s.bins))));
    for (let x = 0; x < pw; x++) {
      const c = Math.min(s.columns - 1, Math.floor((x / pw) * s.columns));
      const base = c * s.bins;
      for (let r = 0; r < ph; r++) {
        const db = s.data[base + rowBin[r]!]!;
        const v = Math.max(0, Math.min(1, 1 - (top - db) / RANGE_DB));
        const [cr, cg, cb] = ramp[Math.round(v * 255)]!;
        const o = (r * pw + x) * 4;
        img.data[o] = cr;
        img.data[o + 1] = cg;
        img.data[o + 2] = cb;
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, px, 0);

    // Axes, in CSS pixels.
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = css(t.muted);
    g.font = '11px ui-monospace, monospace';
    g.textBaseline = 'middle';
    const nyquist = s.bins * s.binHz;
    const plotH = h - BOTTOM;
    const marks =
      scale() === 'log'
        ? [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].filter((f) => f >= s.binHz && f <= nyquist)
        : Array.from({ length: 5 }, (_, i) => (nyquist * i) / 4);
    for (const f of marks) {
      const bin = f / s.binHz;
      const up = scale() === 'log' ? Math.log(Math.max(1, bin)) / Math.log(s.bins) : bin / s.bins;
      const y = Math.min(plotH - 6, Math.max(6, (1 - up) * plotH));
      const label = f >= 1000 ? `${+(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz`;
      g.fillText(label, 4, y);
    }
    const ticks = 6;
    for (let i = 0; i <= ticks; i++) {
      const sec = (duration() * i) / ticks;
      const label = formatSeconds(sec);
      const tw = g.measureText(label).width;
      const x = LEFT + ((w - LEFT) * i) / ticks;
      g.fillText(label, Math.min(w - tw - 2, Math.max(LEFT, x - tw / 2)), h - BOTTOM / 2 + 1);
    }
  }

  useRedraw(() => canvas, draw);

  function onMove(e: PointerEvent) {
    const s = spec();
    if (!canvas || !s) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left - LEFT;
    const y = e.clientY - r.top;
    const plotW = r.width - LEFT;
    const plotH = r.height - BOTTOM;
    if (x < 0 || y < 0 || x > plotW || y > plotH) return setHover('');
    const col = Math.min(s.columns - 1, Math.floor((x / plotW) * s.columns));
    const bin = Math.min(s.bins - 1, Math.round(rowToBin(y, plotH, scale(), s.bins)));
    setHover(`${formatSeconds((x / plotW) * duration())}, ${formatHz(Math.round(bin * s.binHz))}, ${s.data[col * s.bins + bin]!.toFixed(0)} dB`);
  }

  async function save() {
    const a = audio();
    if (!canvas || !a) return;
    try {
      await savePng(canvas, `${baseName(a.name)}-spectrogram.png`, download);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'This picture could not be saved.');
    }
  }

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="audio-spectrogram" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <AudioFilePicker
          tool="audio-spectrogram"
          id="audio-spectrogram-file"
          onLoad={(a) => {
            setAudio(a);
            setSpec(null);
            void analyse();
          }}
          busy={busy()}
        >
          <Show when={audio()}>
            <div class="flex flex-wrap gap-6">
              <div>
                <p class="mb-2 mt-0 text-sm font-medium">Sharper in</p>
                <SegmentedControl
                  aria-label="Sharper in"
                  options={[
                    { value: 'time', label: 'Time' },
                    { value: 'balanced', label: 'Balanced' },
                    { value: 'pitch', label: 'Pitch' },
                  ]}
                  value={detail()}
                  onChange={(d) => {
                    setDetail(d);
                    void analyse();
                  }}
                />
              </div>
              <div>
                <p class="mb-2 mt-0 text-sm font-medium">Frequency scale</p>
                <SegmentedControl
                  aria-label="Frequency scale"
                  options={[
                    { value: 'linear', label: 'Linear' },
                    { value: 'log', label: 'Log (music, speech)' },
                  ]}
                  value={scale()}
                  onChange={(v) => {
                    setScale(v);
                    draw();
                  }}
                />
              </div>
            </div>
          </Show>
          <Show when={busy()}>
            <p class="text-sm text-muted" role="status">Analysing…</p>
          </Show>
          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
          </Show>
          <div class={spec() ? 'space-y-3' : 'hidden'}>
            <Show when={spec()}>
              {(s) => (
                <p class="m-0 text-sm text-fg" role="status">
                  Strongest frequency: <strong>about {formatHz(Math.round(s().strongestHz))}</strong>. Shows 0 Hz to{' '}
                  {formatHz(Math.round(s().bins * s().binHz))} over {formatSeconds(duration())}. Each slice is{' '}
                  {Math.round((FFT[detail()] / (audio()?.buffer.sampleRate ?? 1)) * 1000)} ms long, in steps of {s().binHz.toFixed(1)} Hz.
                </p>
              )}
            </Show>
            <canvas
              ref={canvas}
              class="block w-full rounded border border-border"
              role="img"
              aria-label="Spectrogram: time across, frequency up, brighter is louder"
              onPointerMove={onMove}
              onPointerLeave={() => setHover('')}
            />
            <p class="m-0 min-h-5 font-mono text-xs text-muted">{hover() || 'Point at the picture to read the time, frequency and level.'}</p>
            <Button onClick={() => void save()}>Download PNG</Button>
          </div>
        </AudioFilePicker>
      </div>
      <ToolContent route="audio-spectrogram" copy={copy} />
    </main>
  );
}
