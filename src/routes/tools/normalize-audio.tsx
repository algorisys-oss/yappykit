import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/normalize-audio';
import copy from '../../catalogue/normalize-audio/copy';
import { buildAudioArgs, sampleRateFrom } from '@core/audio/format';
import { LOUDNESS_TARGETS, MAX_LUFS, MIN_LUFS, normalizeFilters, normalizeRate } from '@core/audio/normalize';

/**
 * Normalize Audio (English only; see src/catalogue).
 *
 * Asked as where the file is going, since each destination publishes its own
 * loudness target; the LUFS figure is there for anyone given a number.
 */
export default function Tool() {
  const [lufs, setLufs] = createSignal<number>(LOUDNESS_TARGETS[0].lufs);
  const target = () => LOUDNESS_TARGETS.find((t) => t.lufs === lufs()) ?? null;

  return (
    <AudioEditTool
      tool="normalize-audio"
      copy={copy}
      preview={Preview}
      action="Normalize"
      controls={() => (
        <div class="space-y-4">
          <Choice
            label="Where is it going?"
            options={LOUDNESS_TARGETS.map((t) => ({ value: t.id, label: `${t.label}, ${t.lufs} LUFS` }))}
            value={target()?.id ?? null}
            onChange={(id) => setLufs(LOUDNESS_TARGETS.find((t) => t.id === id)!.lufs)}
          />
          <div class="max-w-60">
            <NumberField id="normalize-audio-lufs" label="Target loudness" unit="LUFS" step={1} value={lufs()} onChange={(v) => setLufs(Math.min(MAX_LUFS, Math.max(MIN_LUFS, v)))} />
          </div>
          <p class="m-0 text-xs text-muted">
            Peaks are held under {target()?.truePeak ?? -1} dBTP. A quiet file brought up a long way also brings up its background noise.
          </p>
        </div>
      )}
      job={(s) => {
        const filters = normalizeFilters({ lufs: lufs(), truePeak: target()?.truePeak ?? -1 });
        return {
          suffix: `-${Math.abs(lufs())}lufs`,
          duration: s.duration,
          build: (input, o) =>
            buildAudioArgs({ input: input.name, ...o, filters, sampleRate: normalizeRate(sampleRateFrom(input.lines)) }),
        };
      }}
    />
  );
}
