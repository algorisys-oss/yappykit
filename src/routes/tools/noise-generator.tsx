import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToneShell, { ChoiceGroup, type MakeVoice } from '../../components/ToneShell';
import { Preview } from '../previews/noise-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { makeLoopable, noiseSamples, type NoiseColour } from '@core/audio/noise';
import copy from '../../catalogue/noise-generator/copy';

/**
 * Noise Generator (English only; see src/catalogue).
 *
 * Live, the page loops ten seconds of noise whose end is folded into its
 * start, so the loop has no click, and ten seconds is long enough that the
 * repeat is hard to hear. A file is computed at its full length, so it never
 * repeats.
 */

const LOOP_S = 10;
const FOLD_S = 0.5;

const COLOURS: { value: NoiseColour; label: string; note: string }[] = [
  { value: 'white', label: 'White', note: 'Equal energy at every frequency: a bright hiss, like an untuned radio.' },
  { value: 'pink', label: 'Pink', note: 'Equal energy in every octave: softer than white, like steady rain. The usual signal for testing speakers.' },
  { value: 'brown', label: 'Brown', note: 'Most energy in the bass: a deep rumble, like a waterfall or a plane cabin.' },
];

export default function Tool() {
  useSeo('noise-generator', copy);
  const [colour, setColour] = createSignal<NoiseColour>('pink');

  const make: MakeVoice = (ctx, out, at, length) => {
    const rate = ctx.sampleRate;
    const fold = Math.round(FOLD_S * rate);
    const raw = noiseSamples(colour(), Math.ceil((length ?? LOOP_S) * rate) + fold);
    const samples = makeLoopable(raw, fold);
    const buffer = ctx.createBuffer(1, samples.length, rate);
    buffer.getChannelData(0).set(samples);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = length === null;
    src.connect(out);
    src.start(at);
    return { stop: (t) => src.stop(t) };
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="noise-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="noise-generator"
          make={make}
          params={() => colour()}
          channels={1}
          lengths={[30, 60, 300]}
          fileName={() => `${colour()}-noise.wav`}
        >
          <ChoiceGroup label="Colour" options={COLOURS} value={colour()} onChange={setColour} />
          <p class="m-0 text-fg" role="status">
            <strong>{COLOURS.find((c) => c.value === colour())!.label} noise.</strong>{' '}
            <span class="text-sm text-muted">{COLOURS.find((c) => c.value === colour())!.note}</span>
          </p>
        </ToneShell>
      </div>
      <ToolContent route="noise-generator" copy={copy} />
    </main>
  );
}
