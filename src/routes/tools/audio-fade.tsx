import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-fade';
import copy from '../../catalogue/audio-fade/copy';
import { buildAudioArgs, durationFrom } from '@core/audio/format';
import { fadeFilters, fitFades, FADE_PRESETS } from '@core/audio/fade';

/**
 * Audio Fade (English only; see src/catalogue).
 *
 * The fade out is placed from the engine's own reading of the length rather
 * than the browser's, so it ends on the last sample and not just short of it.
 */
export default function Tool() {
  const [fadeIn, setFadeIn] = createSignal(2);
  const [fadeOut, setFadeOut] = createSignal(2);
  const presetOf = (n: number) => FADE_PRESETS.find((p) => Number(p.value) === n)?.value ?? null;
  const options = FADE_PRESETS.map((p) => ({ value: p.value, label: p.value === '0' ? p.label : `${p.label}, ${p.value} s` }));

  return (
    <AudioEditTool
      tool="audio-fade"
      copy={copy}
      preview={Preview}
      action="Add fades"
      controls={(s) => (
        <div class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-[1fr_8rem] sm:items-end">
            <Choice label="Fade in" options={options} value={presetOf(fadeIn())} onChange={(v) => setFadeIn(Number(v))} />
            <NumberField id="audio-fade-in" label="Fade in seconds" min={0} step={0.1} value={fadeIn()} onChange={(v) => setFadeIn(Math.max(0, v))} />
          </div>
          <div class="grid gap-4 sm:grid-cols-[1fr_8rem] sm:items-end">
            <Choice label="Fade out" options={options} value={presetOf(fadeOut())} onChange={(v) => setFadeOut(Number(v))} />
            <NumberField id="audio-fade-out" label="Fade out seconds" min={0} step={0.1} value={fadeOut()} onChange={(v) => setFadeOut(Math.max(0, v))} />
          </div>
          <p class="m-0 text-xs text-muted">
            {fadeIn() + fadeOut() > s.duration
              ? (() => {
                  const f = fitFades(fadeIn(), fadeOut(), s.duration);
                  return `Together these are longer than the file, so they shrink to ${f.fadeIn.toFixed(2)} s in and ${f.fadeOut.toFixed(2)} s out and meet in the middle.`;
                })()
              : 'The fade in starts from silence; the fade out ends in silence on the last sample.'}
          </p>
        </div>
      )}
      job={(s) => {
        if (fadeIn() <= 0 && fadeOut() <= 0) return 'Choose a fade in, a fade out, or both.';
        const a = fadeIn();
        const b = fadeOut();
        return {
          suffix: '-faded',
          duration: s.duration,
          build: (input, o) =>
            buildAudioArgs({ input: input.name, ...o, filters: fadeFilters(a, b, durationFrom(input.lines) ?? s.duration) }),
        };
      }}
    />
  );
}
