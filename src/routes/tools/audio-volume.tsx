import { createSignal, Show } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { CheckField, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-volume';
import copy from '../../catalogue/audio-volume/copy';
import { buildAudioArgs } from '@core/audio/format';
import { perceivedRatio, volumeFilters, VOLUME_PRESETS, MAX_DB, MIN_DB } from '@core/audio/volume';

/**
 * Audio Volume (English only; see src/catalogue).
 *
 * Asked as how it should sound, with the decibels underneath for anyone who
 * has a number. Raising the gain can clip, so a limiter is on by default.
 */
export default function Tool() {
  const [db, setDb] = createSignal<number>(VOLUME_PRESETS[2].db);
  const [protect, setProtect] = createSignal(true);
  const preset = () => VOLUME_PRESETS.find((p) => p.db === db())?.id ?? null;
  const ratio = () => perceivedRatio(db());

  return (
    <AudioEditTool
      tool="audio-volume"
      copy={copy}
      preview={Preview}
      action="Change volume"
      controls={() => (
        <div class="space-y-4">
          <Choice
            label="How should it sound?"
            options={VOLUME_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
            value={preset()}
            onChange={(id) => setDb(VOLUME_PRESETS.find((p) => p.id === id)!.db)}
          />
          <div class="max-w-60">
            <NumberField id="audio-volume-db" label="Exact change" unit="dB" step={0.5} value={db()} onChange={(v) => setDb(Math.min(MAX_DB, Math.max(MIN_DB, v)))} />
          </div>
          <p class="m-0 text-sm text-muted">
            {db() === 0
              ? 'No change.'
              : `${db() > 0 ? '+' : ''}${db()} dB sounds about ${ratio() >= 1 ? `${ratio().toFixed(1)} times as loud` : `${Math.round(ratio() * 100)}% as loud`}.`}
          </p>
          <Show when={db() > 0}>
            <CheckField id="audio-volume-protect" label="Keep peaks from clipping" checked={protect()} onChange={setProtect} />
            <p class="m-0 text-xs text-muted">
              {protect()
                ? 'Peaks that would go past full scale are held just under it, so loud parts stay clean.'
                : 'Peaks pushed past full scale will be cut flat, which sounds like crackle on loud parts.'}
            </p>
          </Show>
        </div>
      )}
      job={(s) => {
        if (db() === 0) return 'Choose how much louder or quieter.';
        const filters = volumeFilters(db(), protect());
        return {
          suffix: db() > 0 ? '-louder' : '-quieter',
          duration: s.duration,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters }),
        };
      }}
    />
  );
}
