import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-speed';
import copy from '../../catalogue/audio-speed/copy';
import { buildAudioArgs, sampleRateFrom } from '@core/audio/format';
import { semitonesFor, tapeFilters, MAX_RATE, MIN_RATE } from '@core/audio/speed';

/**
 * Audio Speed (English only; see src/catalogue).
 *
 * Tape-style: the pitch moves with the speed, and the page says by how much.
 * The keep-the-pitch version is Audio Tempo.
 */
const PRESETS = [0.5, 0.75, 1.25, 1.5, 2] as const;

export default function Tool() {
  const [speed, setSpeed] = createSignal(1.25);
  const shift = () => semitonesFor(speed());

  return (
    <AudioEditTool
      tool="audio-speed"
      copy={copy}
      preview={Preview}
      action="Change speed"
      controls={() => (
        <div class="space-y-4">
          <Choice
            label="How fast?"
            options={PRESETS.map((p) => ({ value: String(p), label: `${p}x` }))}
            value={PRESETS.some((p) => p === speed()) ? String(speed()) : null}
            onChange={(v) => setSpeed(Number(v))}
          />
          <div class="max-w-60">
            <NumberField id="audio-speed-exact" label="Exact speed" unit="x" min={MIN_RATE} step={0.05} value={speed()} onChange={(v) => setSpeed(Math.min(MAX_RATE, Math.max(MIN_RATE, v)))} />
          </div>
          <p class="m-0 text-sm text-muted">
            {Math.abs(shift()) < 0.05
              ? 'No change.'
              : `The pitch goes ${shift() > 0 ? 'up' : 'down'} about ${Math.abs(shift()).toFixed(1)} semitones, like a tape played ${shift() > 0 ? 'fast' : 'slow'}.`}
          </p>
        </div>
      )}
      job={(s) => {
        const v = speed();
        if (v === 1) return 'Choose a speed other than 1x.';
        return {
          suffix: `-${v}x`,
          duration: s.duration / v,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters: tapeFilters(v, sampleRateFrom(input.lines)) }),
        };
      }}
    />
  );
}
