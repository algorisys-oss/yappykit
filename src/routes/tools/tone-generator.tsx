import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToneShell, { type MakeVoice } from '../../components/ToneShell';
import { NumberField, SelectField } from '../../components/DesignControls';
import { Preview } from '../previews/tone-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatHz, nearestNote, noteFrequency, PIANO_NOTES } from '@core/audio/notes';
import { clampHz, MAX_HZ, MIN_HZ } from '@core/audio/sweep';
import copy from '../../catalogue/tone-generator/copy';

/**
 * Tone Generator (English only; see src/catalogue).
 *
 * Web Audio's oscillators are band-limited, so a square or sawtooth here has
 * no aliasing whistle even at high pitches, and the WAV is rendered by the
 * same oscillator offline.
 */

type Wave = 'sine' | 'square' | 'sawtooth' | 'triangle';
/** Square and sawtooth carry more energy at the same peak, so they are turned down to sound about as loud. */
const LEVEL: Record<Wave, number> = { sine: 0.5, triangle: 0.5, sawtooth: 0.35, square: 0.3 };

export default function Tool() {
  useSeo('tone-generator', copy);
  const [hz, setHz] = createSignal(1000);
  const [note, setNote] = createSignal('');
  const [wave, setWave] = createSignal<Wave>('sine');
  const freq = () => clampHz(hz());

  const make: MakeVoice = (ctx, out, at) => {
    const osc = ctx.createOscillator();
    const level = ctx.createGain();
    osc.type = wave();
    osc.frequency.value = freq();
    level.gain.value = LEVEL[wave()];
    osc.connect(level).connect(out);
    osc.start(at);
    return {
      stop: (t) => osc.stop(t),
      retune: () => {
        osc.type = wave();
        osc.frequency.setTargetAtTime(freq(), ctx.currentTime, 0.01);
        level.gain.setTargetAtTime(LEVEL[wave()], ctx.currentTime, 0.01);
      },
    };
  };

  const near = () => {
    const n = nearestNote(freq());
    return n.cents === 0 ? n.name : `near ${n.name}, ${n.cents > 0 ? '+' : ''}${n.cents} cents`;
  };
  const hzSlug = () => String(+freq().toFixed(2)).replace('.', '_');

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="tone-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="tone-generator"
          make={make}
          params={() => [freq(), wave()]}
          channels={1}
          fileName={() => `tone-${hzSlug()}hz-${wave()}.wav`}
        >
          <div class="grid gap-4 sm:grid-cols-2">
            <SelectField
              id="tone-note"
              label="Note"
              value={note()}
              options={[{ value: '', label: 'Any frequency' }, ...PIANO_NOTES.map((n) => ({ value: n.name, label: `${n.name} (${formatHz(+noteFrequency(n.midi).toFixed(2))})` }))]}
              onChange={(v) => {
                setNote(v);
                const n = PIANO_NOTES.find((p) => p.name === v);
                if (n) setHz(+noteFrequency(n.midi).toFixed(2));
              }}
            />
            <NumberField
              id="tone-hz"
              label="Frequency"
              unit="Hz"
              min={MIN_HZ}
              value={hz()}
              hint={`${MIN_HZ} to ${MAX_HZ.toLocaleString('en-US')}`}
              onChange={(v) => {
                setHz(v);
                setNote('');
              }}
            />
          </div>
          <div>
            <p class="mb-2 mt-0 text-sm font-medium">Wave shape</p>
            <SegmentedControl
              aria-label="Wave shape"
              options={[
                { value: 'sine', label: 'Sine' },
                { value: 'square', label: 'Square' },
                { value: 'sawtooth', label: 'Sawtooth' },
                { value: 'triangle', label: 'Triangle' },
              ]}
              value={wave()}
              onChange={setWave}
            />
          </div>
          <p class="m-0 text-lg text-fg" role="status">
            <strong class="font-mono">{formatHz(freq())}</strong> <span class="text-muted">· {near()}</span>
          </p>
        </ToneShell>
      </div>
      <ToolContent route="tone-generator" copy={copy} />
    </main>
  );
}
