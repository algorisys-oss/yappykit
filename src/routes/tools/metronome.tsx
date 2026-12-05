import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToneShell, { ChoiceGroup, type MakeVoice } from '../../components/ToneShell';
import { GhostButton, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/metronome';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  clampBpm,
  formatInterval,
  scheduleBeats,
  tempoMarking,
  MAX_BPM,
  MIN_BPM,
  SCHEDULE_AHEAD_S,
  TICK_MS,
  type Beat,
} from '@core/audio/metronome';
import copy from '../../catalogue/metronome/copy';

/**
 * Metronome (English only; see src/catalogue).
 *
 * A lookahead scheduler (see @core/audio/metronome): a timer books each click
 * at an exact time on the audio clock shortly before it is due. In a hidden
 * tab, where timers are slowed, it books further ahead so no beat is missed.
 * For a file, every click is booked at once on the offline context.
 */

const HIDDEN_AHEAD_S = 1.5;
const CLICK_S = 0.05;
/** After the shell's fade-in, so the first click is as loud as the rest. */
const FIRST_S = 0.03;

function click(ctx: BaseAudioContext, out: AudioNode, time: number, accent: boolean): OscillatorNode {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.value = accent ? 1600 : 1000;
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(accent ? 0.9 : 0.6, time + 0.001);
  g.gain.exponentialRampToValueAtTime(0.001, time + CLICK_S);
  o.connect(g).connect(out);
  o.start(time);
  o.stop(time + CLICK_S);
  return o;
}

export default function Tool() {
  useSeo('metronome', copy);
  const [bpmText, setBpm] = createSignal(100);
  const [perBar, setPerBar] = createSignal('4');
  const [current, setCurrent] = createSignal(-1);
  const bpm = () => clampBpm(bpmText());
  const beatsPerBar = () => Number(perBar());
  /** Booked beats, as seconds from the start of play, for the light that follows the beat. */
  let booked: Beat[] = [];

  const make: MakeVoice = (ctx, out, at, length) => {
    if (length !== null) {
      for (const b of scheduleBeats({ nextTime: FIRST_S, beat: 0 }, length - CLICK_S, bpm(), beatsPerBar()).beats) click(ctx, out, at + b.time, b.accent);
      return { stop: () => {} };
    }
    const live = new Set<OscillatorNode>();
    let state = { nextTime: at + FIRST_S, beat: 0 };
    booked = [];
    const book = () => {
      const ahead = document.hidden ? HIDDEN_AHEAD_S : SCHEDULE_AHEAD_S;
      const r = scheduleBeats(state, ctx.currentTime + ahead, bpm(), beatsPerBar());
      state = r.state;
      for (const b of r.beats) {
        const o = click(ctx, out, b.time, b.accent);
        live.add(o);
        o.onended = () => live.delete(o);
        booked.push({ ...b, time: b.time - at });
      }
      if (booked.length > 64) booked = booked.slice(-32);
    };
    book();
    const timer = setInterval(book, TICK_MS);
    return {
      stop: (t) => {
        clearInterval(timer);
        for (const o of live) o.stop(t);
        booked = [];
      },
      // The next booking reads the new tempo; nothing already booked needs to move.
      retune: () => {},
    };
  };

  const step = (d: number) => setBpm(clampBpm(bpm() + d));

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="metronome" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="metronome"
          make={make}
          params={() => [bpm(), beatsPerBar()]}
          channels={1}
          lengths={[30, 60, 300]}
          fileName={() => `metronome-${bpm()}bpm-${beatsPerBar()}-beats.wav`}
          onTime={(t) => {
            if (t === null) return setCurrent(-1);
            let hit = -1;
            for (const b of booked) if (b.time <= t) hit = b.index;
            setCurrent(hit);
          }}
        >
          <div class="flex flex-wrap items-end gap-3">
            <div class="w-40">
              <NumberField id="metronome-bpm" label="Tempo" unit="BPM" min={MIN_BPM} step={1} value={bpmText()} onChange={setBpm} hint={`${MIN_BPM} to ${MAX_BPM}`} />
            </div>
            <GhostButton onClick={() => step(-1)} title="Slower by 1 BPM">
              −1
            </GhostButton>
            <GhostButton onClick={() => step(1)} title="Faster by 1 BPM">
              +1
            </GhostButton>
            <GhostButton onClick={() => step(-10)} title="Slower by 10 BPM">
              −10
            </GhostButton>
            <GhostButton onClick={() => step(10)} title="Faster by 10 BPM">
              +10
            </GhostButton>
          </div>
          <ChoiceGroup
            label="Beats per bar"
            options={[
              { value: '1', label: 'No accent' },
              ...['2', '3', '4', '5', '6', '7'].map((n) => ({ value: n, label: n })),
            ]}
            value={perBar()}
            onChange={setPerBar}
          />
          <p class="m-0 text-lg text-fg" role="status">
            <strong class="font-mono">{bpm()} BPM</strong> <span class="text-muted">· {tempoMarking(bpm())} · {formatInterval(bpm())}</span>
          </p>
          <div class="flex gap-2" aria-hidden="true">
            <For each={Array.from({ length: beatsPerBar() }, (_, i) => i)}>
              {(i) => (
                <span
                  class={`h-5 w-5 rounded-full border-2 ${
                    current() >= 0 && current() % beatsPerBar() === i ? 'border-accent bg-accent' : 'border-border bg-transparent'
                  }`}
                />
              )}
            </For>
          </div>
        </ToneShell>
      </div>
      <ToolContent route="metronome" copy={copy} />
    </main>
  );
}
