import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { GhostButton, download, useCopy } from '../../components/DesignControls';
import { ENGINE_NOTE, FilePicker, StatusLine, UNSUPPORTED, engineError, fileSize, useEngineSupported } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-inspector';
import { useSeo } from '../../lib/seo';
import { probeFile } from '@core/video/ffmpeg';
import { describeMedia, parseProbe, type InfoRow } from '@core/video/probe';
import { outputName } from '@core/video/audio';
import copy from '../../catalogue/video-inspector/copy';

/**
 * Video Inspector (English only; see src/catalogue).
 *
 * Reads the stream table the engine prints when it opens a file, and decodes
 * nothing, so a two-hour film is described as quickly as a short clip. The
 * engine is the reason a phone's HEVC MOV or an MKV is described at all: a
 * <video> element only reports what it can play.
 */

interface Described {
  name: string;
  bytes: number;
  rows: InfoRow[];
}

export default function Tool() {
  useSeo('video-inspector', copy);
  const supported = useEngineSupported();
  const [result, setResult] = createSignal<Described | null>(null);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const { copied, copy: copyText } = useCopy();
  let generation = 0;

  async function inspect(file: File) {
    const mine = ++generation;
    setResult(null);
    setError('');
    setBusy(true);
    setStatus(`Reading ${file.name}. ${ENGINE_NOTE}`);
    try {
      const info = parseProbe(await probeFile(file));
      if (mine !== generation) return;
      if (!info.video && info.audio.length === 0) {
        setError('Nothing playable could be read from this file. It may be damaged, or not a video at all.');
        return;
      }
      setResult({ name: file.name, bytes: file.size, rows: [{ label: 'File size', value: fileSize(file.size) }, ...describeMedia(info, file.name)] });
    } catch (err) {
      if (mine === generation) setError(engineError(err));
    } finally {
      if (mine === generation) {
        setBusy(false);
        setStatus('');
      }
    }
  }

  const asText = (d: Described) => [d.name, ...d.rows.map((r) => `${r.label}: ${r.value}`)].join('\n') + '\n';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="video-inspector" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Show when={supported()} fallback={<p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">{UNSUPPORTED}</p>}>
        <div class="mt-8 space-y-6">
          <FilePicker id="video-inspector-file" label="Choose a video" accept="video/*,.mkv,.mov,.avi,.ts,.m2ts,.flv,.3gp,.wmv" disabled={busy()} onFiles={(f) => void inspect(f[0]!)} />
          <StatusLine status={status()} error={error()} progress={0} busy={busy()} />
          <Show when={result()}>
            {(d) => (
              <div class="space-y-3">
                <h2 class="m-0 break-all text-base font-semibold">{d().name}</h2>
                <dl class="m-0 divide-y divide-border rounded border border-border">
                  <For each={d().rows}>
                    {(r) => (
                      <div class="grid grid-cols-[minmax(8rem,12rem)_1fr] gap-3 px-3 py-2 text-sm">
                        <dt class="text-muted">{r.label}</dt>
                        <dd class="m-0 break-words text-fg">{r.value}</dd>
                      </div>
                    )}
                  </For>
                </dl>
                <div class="flex flex-wrap gap-2">
                  <GhostButton onClick={() => void copyText('all', asText(d()))}>{copied() === 'all' ? 'Copied' : 'Copy details'}</GhostButton>
                  <GhostButton onClick={() => download(asText(d()), outputName(d().name, '-info', 'txt'))}>Download as text</GhostButton>
                </div>
              </div>
            )}
          </Show>
        </div>
      </Show>
      <ToolContent route="video-inspector" copy={copy} />
    </main>
  );
}
