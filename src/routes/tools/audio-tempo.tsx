import { createSignal, Show } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { NumberField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-tempo';
import copy from '../../catalogue/audio-tempo/copy';
import { buildAudioArgs, formatSeconds } from '@core/audio/format';
import { tempoFilters, tempoToFit, TEMPO_PRESETS, MAX_TEMPO, MIN_TEMPO } from '@core/audio/tempo';
import { parseTimecode } from '@core/video/trim';

/**
 * Audio Tempo (English only; see src/catalogue).
 *
 * Faster or slower with the pitch kept. Besides the presets it takes the
 * outcome itself, a length to fit, and solves for the tempo.
 */
export default function Tool() {
  const [tempo, setTempo] = createSignal(1.25);
  const [fit, setFit] = createSignal('');
  const [fitNote, setFitNote] = createSignal('');

  return (
    <AudioEditTool
      tool="audio-tempo"
      copy={copy}
      preview={Preview}
      action="Change tempo"
      controls={(s) => {
        setFit('');
        setFitNote('');
        const fitTo = (text: string) => {
          setFit(text);
          const target = parseTimecode(text);
          const r = target === null ? null : tempoToFit(s.duration, target);
          if (!r) return setFitNote('');
          setTempo(r.tempo);
          setFitNote(
            r.clamped
              ? `That is beyond the ${MIN_TEMPO}x to ${MAX_TEMPO}x range, so ${r.tempo}x is as close as it gets: ${formatSeconds(s.duration / r.tempo)}.`
              : `${r.tempo}x makes it ${formatSeconds(s.duration / r.tempo)}.`,
          );
        };
        return (
          <div class="space-y-4">
            <Choice
              label="How fast?"
              options={TEMPO_PRESETS.map((p) => ({ value: String(p), label: `${p}x` }))}
              value={TEMPO_PRESETS.some((p) => p === tempo()) ? String(tempo()) : null}
              onChange={(v) => {
                setFit('');
                setFitNote('');
                setTempo(Number(v));
              }}
            />
            <div class="grid gap-4 sm:grid-cols-2">
              <NumberField id="audio-tempo-exact" label="Exact tempo" unit="x" min={MIN_TEMPO} step={0.05} value={tempo()} onChange={(v) => setTempo(Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, v)))} />
              <TextField id="audio-tempo-fit" label="Or make it last" value={fit()} onInput={fitTo} placeholder="01:00" />
            </div>
            <Show when={fitNote()}>
              <p class="m-0 text-sm text-muted">{fitNote()}</p>
            </Show>
            <p class="m-0 text-xs text-muted">The pitch stays where it is. Past about 1.5x, speech starts to sound clipped.</p>
          </div>
        );
      }}
      job={(s) => {
        const v = tempo();
        if (v === 1) return 'Choose a tempo other than 1x.';
        return {
          suffix: `-tempo-${v}x`,
          duration: s.duration / v,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters: tempoFilters(v) }),
        };
      }}
    />
  );
}
