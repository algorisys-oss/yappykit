import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToneShell, { ChoiceGroup, type MakeVoice } from '../../components/ToneShell';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/binaural-beats';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatHz } from '@core/audio/notes';
import { bandFor, BEAT_PRESETS, earFrequencies } from '@core/audio/binaural';
import copy from '../../catalogue/binaural-beats/copy';

/**
 * Binaural Beats (English only; see src/catalogue).
 *
 * Two oscillators into the two inputs of a channel merger: left in one ear,
 * right in the other. Nothing mixes them, which is the whole point.
 */

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
const label = (beat: number) => `${beat} Hz, ${bandFor(beat).toLowerCase()}`;

export default function Tool() {
  useSeo('binaural-beats', copy);
  const [beat, setBeat] = createSignal(6);
  const [carrier, setCarrier] = createSignal(200);
  const b = () => clamp(beat(), 0.5, 50);
  const c = () => clamp(carrier(), 60, 1500);
  const ears = () => earFrequencies(c(), b());

  const make: MakeVoice = (ctx, out, at) => {
    const merge = ctx.createChannelMerger(2);
    const level = ctx.createGain();
    level.gain.value = 0.4;
    const left = ctx.createOscillator();
    const right = ctx.createOscillator();
    left.frequency.value = ears().left;
    right.frequency.value = ears().right;
    left.connect(merge, 0, 0);
    right.connect(merge, 0, 1);
    merge.connect(level).connect(out);
    left.start(at);
    right.start(at);
    return {
      stop: (t) => {
        left.stop(t);
        right.stop(t);
      },
      retune: () => {
        left.frequency.setTargetAtTime(ears().left, ctx.currentTime, 0.05);
        right.frequency.setTargetAtTime(ears().right, ctx.currentTime, 0.05);
      },
    };
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="binaural-beats" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="binaural-beats"
          make={make}
          params={() => [b(), c()]}
          channels={2}
          lengths={[60, 300]}
          fileName={() => `binaural-${String(b()).replace('.', '_')}hz-beat-${Math.round(c())}hz.wav`}
        >
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">
            Use headphones. Each ear must hear only its own tone; through speakers the two mix in the air and the effect is lost.
          </p>
          <ChoiceGroup
            label="The beat you want"
            options={BEAT_PRESETS.map((p) => ({ value: String(p.beat), label: label(p.beat) }))}
            value={String(b())}
            onChange={(v) => setBeat(Number(v))}
          />
          <div class="grid gap-4 sm:grid-cols-2">
            <NumberField id="binaural-beat" label="Beat frequency" unit="Hz" min={0.5} step={0.5} value={beat()} hint="0.5 to 50" onChange={setBeat} />
            <NumberField id="binaural-carrier" label="Carrier tone" unit="Hz" min={60} value={carrier()} hint="60 to 1,500" onChange={setCarrier} />
          </div>
          <p class="m-0 text-lg text-fg" role="status">
            <strong>{label(b())}</strong>
            <span class="block text-sm text-muted">
              Left ear {formatHz(ears().left)}, right ear {formatHz(ears().right)}
            </span>
          </p>
        </ToneShell>
      </div>
      <ToolContent route="binaural-beats" copy={copy} />
    </main>
  );
}
