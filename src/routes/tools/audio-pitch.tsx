import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-pitch';
import copy from '../../catalogue/audio-pitch/copy';
import { buildAudioArgs, sampleRateFrom } from '@core/audio/format';
import { pitchFilters, PITCH_STEPS, MAX_SEMITONES, MIN_SEMITONES } from '@core/audio/pitch';

/**
 * Audio Pitch (English only; see src/catalogue).
 *
 * Steps named the way musicians say them, with semitones underneath; the
 * length does not change.
 */
export default function Tool() {
  const [semitones, setSemitones] = createSignal(2);

  return (
    <AudioEditTool
      tool="audio-pitch"
      copy={copy}
      preview={Preview}
      action="Shift pitch"
      controls={() => (
        <div class="space-y-4">
          <Choice
            label="Which way?"
            options={PITCH_STEPS}
            value={PITCH_STEPS.find((p) => Number(p.value) === semitones())?.value ?? null}
            onChange={(v) => setSemitones(Number(v))}
          />
          <div class="max-w-60">
            <NumberField
              id="audio-pitch-semitones"
              label="Semitones"
              hint="12 is an octave"
              step={0.1}
              value={semitones()}
              onChange={(v) => setSemitones(Math.min(MAX_SEMITONES, Math.max(MIN_SEMITONES, v)))}
            />
          </div>
          <p class="m-0 text-xs text-muted">
            Voices shifted more than three or four semitones start to sound like a different person, because their character moves with the pitch.
          </p>
        </div>
      )}
      job={(s) => {
        const n = semitones();
        if (n === 0) return 'Choose a shift up or down.';
        return {
          suffix: `-pitch-${n > 0 ? 'up' : 'down'}-${Math.abs(n)}`,
          duration: s.duration,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters: pitchFilters(n, sampleRateFrom(input.lines)) }),
        };
      }}
    />
  );
}
