import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import AudioFilePicker, { channelCopies, type LoadedAudio } from '../../components/AudioFilePicker';
import { GhostButton } from '../../components/DesignControls';
import { Preview } from '../previews/audio-inspector';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import { analyzeAudio, formatDb, formatDc, formatSeconds, MIN_GAP_S, SILENCE_DB, type AudioInput, type AudioStats } from '@core/audio/analyze';
import { formatHz } from '@core/audio/notes';
import copy from '../../catalogue/audio-inspector/copy';

/**
 * Audio Inspector (English only; see src/catalogue).
 *
 * The browser decodes the file; the per-sample measuring runs in a worker.
 * The codec line needs ffmpeg, a 30 MB download, so it is a separate step the
 * visitor asks for rather than a cost every visit pays.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/audio/analyze.worker.ts', import.meta.url), { type: 'module' }));

const channelName = (n: number) => (n === 1 ? '1 (mono)' : n === 2 ? '2 (stereo)' : String(n));
const kb = (n: number) => (n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export default function Tool() {
  useSeo('audio-inspector', copy);
  const [audio, setAudio] = createSignal<LoadedAudio | null>(null);
  const [stats, setStats] = createSignal<AudioStats | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [codec, setCodec] = createSignal<string[] | null>(null);
  const [codecState, setCodecState] = createSignal<'idle' | 'loading' | 'failed'>('idle');
  let generation = 0;

  async function load(a: LoadedAudio) {
    const mine = ++generation;
    setAudio(a);
    setStats(null);
    setCodec(null);
    setCodecState('idle');
    setError('');
    setBusy(true);
    const channels = channelCopies(a.buffer);
    try {
      const s = await runOnce<AudioInput, AudioStats>(makeWorker, { sampleRate: a.buffer.sampleRate, channels }, {
        transfer: channels.map((c) => c.buffer as ArrayBuffer),
        fallback: analyzeAudio,
      });
      if (mine === generation) setStats(s);
    } catch {
      if (mine === generation) setError('The file decoded, but measuring it failed. It may be too long for this tab’s memory.');
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  async function showCodec() {
    const a = audio();
    if (!a) return;
    const mine = generation;
    setCodecState('loading');
    try {
      const { probeFile } = await import('@core/video/ffmpeg');
      const lines = await probeFile(a.file);
      if (mine !== generation) return;
      setCodec(lines.map((l) => l.trim()).filter((l) => /^(Input #|Duration:|Stream #)/.test(l)));
      setCodecState('idle');
    } catch {
      if (mine === generation) setCodecState('failed');
    }
  }

  const rows = (s: AudioStats, a: LoadedAudio): [string, string][] => {
    const stereo = s.channelCount === 2;
    const per = (f: (c: AudioStats['perChannel'][number]) => string) =>
      stereo ? `left ${f(s.perChannel[0]!)}, right ${f(s.perChannel[1]!)}` : f(s.perChannel[0]!);
    return [
      ['Format', a.format ?? 'Not recognised from the header'],
      ['Duration', formatSeconds(s.duration)],
      ['Sample rate', a.nativeRate ? formatHz(s.sampleRate) : `Unknown (decoded at ${formatHz(s.sampleRate)})`],
      ['Channels', channelName(s.channelCount)],
      ['Peak level', stereo ? `${formatDb(s.peakDb)} (${per((c) => formatDb(c.peakDb))})` : formatDb(s.peakDb)],
      ['Average level (RMS)', stereo ? `${formatDb(s.rmsDb)} (${per((c) => formatDb(c.rmsDb))})` : formatDb(s.rmsDb)],
      ['Clipping', s.clipped === 0 ? 'None' : `${s.clipped.toLocaleString('en-US')} samples at full scale`],
      ['DC offset', per((c) => formatDc(c.dcOffset))],
      ['Silence at the start', formatSeconds(s.leadingSilence)],
      ['Silence at the end', formatSeconds(s.trailingSilence)],
    ];
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="audio-inspector" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <AudioFilePicker tool="audio-inspector" id="audio-inspector-file" onLoad={(a) => void load(a)} busy={busy()}>
          <Show when={busy()}>
            <p class="text-sm text-muted" role="status">Measuring every sample…</p>
          </Show>
          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
          </Show>
          <Show when={stats() && audio() ? { s: stats()!, a: audio()! } : null}>
            {(r) => (
              <section class="space-y-4" aria-label="What is in the file">
                <p class="m-0 text-sm text-muted">
                  {r().a.name} · {kb(r().a.file.size)}
                </p>
                <dl class="m-0 grid grid-cols-1 gap-x-6 gap-y-2 rounded border border-border bg-surface p-4 text-sm sm:grid-cols-[max-content_1fr]">
                  <For each={rows(r().s, r().a)}>
                    {([k, v]) => (
                      <>
                        <dt class="text-muted">{k}</dt>
                        <dd class="m-0 font-mono text-fg">{v}</dd>
                      </>
                    )}
                  </For>
                  <dt class="text-muted">Silent stretches</dt>
                  <dd class="m-0 font-mono text-fg">
                    <Show when={r().s.gaps.length} fallback={`None of ${MIN_GAP_S} s or longer`}>
                      <For each={r().s.gaps.slice(0, 20)}>
                        {(g) => (
                          <span class="block">
                            {formatSeconds(g.start)} to {formatSeconds(g.end)}
                          </span>
                        )}
                      </For>
                      <Show when={r().s.gaps.length > 20}>
                        <span class="block text-muted">and {r().s.gaps.length - 20} more</span>
                      </Show>
                    </Show>
                  </dd>
                </dl>
                <p class="m-0 text-xs text-muted">
                  Silence means quieter than {SILENCE_DB} dBFS. Levels are sample peaks and plain RMS, not LUFS loudness.
                </p>

                <div class="space-y-2">
                  <Show when={!codec()}>
                    <GhostButton onClick={() => void showCodec()} disabled={codecState() === 'loading'}>
                      {codecState() === 'loading' ? 'Loading the engine…' : 'Show codec details'}
                    </GhostButton>
                    <p class="m-0 text-xs text-muted">
                      Reads the codec and bitrate with ffmpeg, which is a one-time 30 MB download. It still runs in this tab.
                    </p>
                  </Show>
                  <Show when={codecState() === 'failed'}>
                    <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                      The codec reader could not start. Check your connection, since the engine is downloaded the first time.
                    </p>
                  </Show>
                  <Show when={codec()}>
                    {(lines) => (
                      <pre class="m-0 overflow-x-auto whitespace-pre-wrap break-all rounded border border-border bg-surface p-3 text-xs text-fg">
                        {lines().join('\n') || 'ffmpeg found no streams in this file.'}
                      </pre>
                    )}
                  </Show>
                </div>
              </section>
            )}
          </Show>
        </AudioFilePicker>
      </div>
      <ToolContent route="audio-inspector" copy={copy} />
    </main>
  );
}
