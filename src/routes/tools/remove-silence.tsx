import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { Preview } from '../previews/remove-silence';
import copy from '../../catalogue/remove-silence/copy';
import { buildAudioArgs } from '@core/audio/format';
import { silenceFilters, NOISE_FLOORS, SILENCE_PRESETS } from '@core/audio/silence';

/**
 * Remove Silence (English only; see src/catalogue).
 *
 * Asked as which pauses should go and how quiet the room was. How much is cut
 * depends on the recording, so the new length is shown after the run, read
 * from the result itself.
 */
type PresetId = (typeof SILENCE_PRESETS)[number]['id'];
type FloorId = (typeof NOISE_FLOORS)[number]['id'];

export default function Tool() {
  const [preset, setPreset] = createSignal<PresetId>('pauses');
  const [floor, setFloor] = createSignal<FloorId>('quiet');
  const rule = () => SILENCE_PRESETS.find((p) => p.id === preset())!;

  return (
    <AudioEditTool
      tool="remove-silence"
      copy={copy}
      preview={Preview}
      action="Remove silence"
      controls={() => (
        <div class="space-y-4">
          <Choice label="Which pauses should go?" options={SILENCE_PRESETS.map((p) => ({ value: p.id, label: p.label }))} value={preset()} onChange={setPreset} />
          <Choice label="How quiet was the room?" options={NOISE_FLOORS.map((n) => ({ value: n.id, label: n.label }))} value={floor()} onChange={setFloor} />
          <p class="m-0 text-xs text-muted">
            Pauses longer than {rule().minPause} s are cut down to {Math.min(rule().keep, rule().minPause / 2)} s, so speech keeps a breath between
            sentences. Silence at the very start and end goes too.
          </p>
        </div>
      )}
      job={() => {
        const filters = silenceFilters(rule(), NOISE_FLOORS.find((n) => n.id === floor())!.db);
        return {
          suffix: '-no-silence',
          duration: null,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters }),
        };
      }}
    />
  );
}
