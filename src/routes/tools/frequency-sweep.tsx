import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToneShell, { ChoiceGroup, type MakeVoice } from '../../components/ToneShell';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/frequency-sweep';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatHz } from '@core/audio/notes';
import { clampHz, describeSweep, sweepFrequencyAt } from '@core/audio/sweep';
import copy from '../../catalogue/frequency-sweep/copy';

/**
 * Frequency Sweep (English only; see src/catalogue).
 *
 * The oscillator's exponential ramp is the log sweep itself, so the page only
 * predicts the current frequency for the readout (sweepFrequencyAt) and never
 * steps it from a timer.
 */

const PRESETS = [
  { id: 'full', label: 'Full range', from: 20, to: 20000, seconds: 20 },
  { id: 'bass', label: 'Bass and subwoofer', from: 20, to: 200, seconds: 15 },
  { id: 'high', label: 'High hearing range', from: 8000, to: 20000, seconds: 20 },
] as const;

const MAX_SECONDS = 300;

export default function Tool() {
  useSeo('frequency-sweep', copy);
  const [from, setFrom] = createSignal(20);
  const [to, setTo] = createSignal(20000);
  const [seconds, setSeconds] = createSignal(20);
  const [now, setNow] = createSignal<number | null>(null);
  const [stoppedAt, setStoppedAt] = createSignal<number | null>(null);

  const f0 = () => clampHz(from());
  const f1 = () => clampHz(to());
  const len = () => Math.min(MAX_SECONDS, Math.max(1, Math.round(seconds() || 1)));
  const preset = () => PRESETS.find((p) => p.from === from() && p.to === to() && p.seconds === seconds())?.id ?? '';
  const blocked = () => (f0() === f1() ? 'Pick two different frequencies.' : '');

  const make: MakeVoice = (ctx, out, at) => {
    const osc = ctx.createOscillator();
    const level = ctx.createGain();
    level.gain.value = 0.5;
    osc.frequency.setValueAtTime(f0(), at);
    osc.frequency.exponentialRampToValueAtTime(f1(), at + len());
    osc.connect(level).connect(out);
    osc.start(at);
    osc.stop(at + len());
    return { stop: (t) => osc.stop(t) };
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="frequency-sweep" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="frequency-sweep"
          make={make}
          params={() => [f0(), f1(), len()]}
          ends={() => len()}
          channels={1}
          blocked={blocked}
          fileName={() => `sweep-${Math.round(f0())}hz-${Math.round(f1())}hz-${len()}s.wav`}
          onTime={(t) => {
            if (t === null) {
              if (now() !== null) setStoppedAt(now());
              setNow(null);
            } else {
              setStoppedAt(null);
              setNow(sweepFrequencyAt(t, f0(), f1(), len()));
            }
          }}
        >
          <ChoiceGroup
            label="What are you testing?"
            options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
            value={preset()}
            onChange={(id) => {
              const p = PRESETS.find((x) => x.id === id)!;
              setFrom(p.from);
              setTo(p.to);
              setSeconds(p.seconds);
            }}
          />
          <div class="grid gap-4 sm:grid-cols-3">
            <NumberField id="sweep-from" label="Start frequency" unit="Hz" min={10} value={from()} onChange={setFrom} />
            <NumberField id="sweep-to" label="End frequency" unit="Hz" min={10} value={to()} onChange={setTo} />
            <NumberField id="sweep-seconds" label="Length" unit="s" min={1} step={1} value={seconds()} onChange={setSeconds} />
          </div>
          <p class="m-0 text-lg text-fg" role="status">
            <strong class="font-mono">{describeSweep(f0(), f1(), len())}</strong>
          </p>
          <p class="m-0 min-h-6 font-mono text-sm text-muted">
            <Show when={now() !== null} fallback={stoppedAt() !== null ? `Stopped at ${formatHz(Math.round(stoppedAt()!))}` : ''}>
              Now {formatHz(Math.round(now()!))}
            </Show>
          </p>
        </ToneShell>
      </div>
      <ToolContent route="frequency-sweep" copy={copy} />
    </main>
  );
}
