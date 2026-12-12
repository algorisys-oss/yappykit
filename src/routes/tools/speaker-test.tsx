import { createSignal, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Gate } from '../../components/GenerateTool';
import { Preview } from '../previews/speaker-test';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/speaker-test/copy';

/**
 * Speaker Test (English only; see src/catalogue).
 *
 * Each check is a question with an answer you can hear: does the left sound
 * come from the left, does the sweep reach your speakers' lowest notes, are
 * both speakers wired the same way round. Sound is made here with Web Audio;
 * nothing is downloaded or recorded.
 */

type Check = 'left' | 'right' | 'both' | 'sweep' | 'in-phase' | 'out-of-phase';

const CHECKS: ReadonlyArray<{ id: Check; label: string; note: string }> = [
  { id: 'left', label: 'Left', note: 'Three beeps from the left speaker only.' },
  { id: 'right', label: 'Right', note: 'Three beeps from the right speaker only.' },
  { id: 'both', label: 'Both', note: 'Three beeps from both, which should sound centred.' },
  { id: 'sweep', label: 'Sweep 20 Hz to 20 kHz', note: 'A tone rising from the lowest bass to the highest treble over 12 seconds. Note where it fades in and out.' },
  { id: 'in-phase', label: 'In phase', note: 'A low hum played the same in both speakers. It should sound full and centred.' },
  { id: 'out-of-phase', label: 'Out of phase', note: 'The same hum with one speaker reversed. It should sound thinner and come from nowhere in particular.' },
];

/** 'Sweep 20 Hz to 20 kHz' reads as 'Play sweep 20 Hz to 20 kHz': only the first letter drops, the units keep their case. */
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Quiet on purpose: a test tone at full scale is unpleasant on headphones turned up for music. */
const LEVEL = 0.2;

export default function Tool() {
  useSeo('speaker-test', copy);
  const [playing, setPlaying] = createSignal<Check | null>(null);
  let ctx: AudioContext | null = null;
  let stopAll: (() => void) | null = null;
  let endTimer = 0;

  const stop = () => {
    clearTimeout(endTimer);
    stopAll?.();
    stopAll = null;
    setPlaying(null);
  };
  onCleanup(() => {
    stop();
    void ctx?.close();
  });

  function play(check: Check) {
    stop();
    ctx ??= new AudioContext();
    void ctx.resume();
    const c = ctx;
    const now = c.currentTime + 0.05;
    const merger = c.createChannelMerger(2);
    merger.connect(c.destination);
    const nodes: AudioScheduledSourceNode[] = [];

    /** One oscillator into the chosen channels, each with its own sign. */
    const tone = (freq: number, from: number, to: number, channels: { ch: 0 | 1; sign: 1 | -1 }[]) => {
      const osc = c.createOscillator();
      osc.frequency.value = freq;
      const env = c.createGain();
      env.gain.setValueAtTime(0, from);
      env.gain.linearRampToValueAtTime(LEVEL, from + 0.02);
      env.gain.setValueAtTime(LEVEL, to - 0.02);
      env.gain.linearRampToValueAtTime(0, to);
      osc.connect(env);
      for (const { ch, sign } of channels) {
        const g = c.createGain();
        g.gain.value = sign;
        env.connect(g);
        g.connect(merger, 0, ch);
      }
      osc.start(from);
      osc.stop(to + 0.05);
      nodes.push(osc);
      return osc;
    };

    let length = 0;
    if (check === 'left' || check === 'right' || check === 'both') {
      const channels = check === 'both' ? [{ ch: 0 as const, sign: 1 as const }, { ch: 1 as const, sign: 1 as const }] : [{ ch: (check === 'left' ? 0 : 1) as 0 | 1, sign: 1 as const }];
      for (let i = 0; i < 3; i++) tone(660, now + i * 0.45, now + i * 0.45 + 0.25, channels);
      length = 1.4;
    } else if (check === 'sweep') {
      length = 12;
      const osc = tone(20, now, now + length, [{ ch: 0, sign: 1 }, { ch: 1, sign: 1 }]);
      // Exponential, so each octave gets the same time: a linear sweep would spend 11 of 12 seconds above 2 kHz.
      osc.frequency.setValueAtTime(20, now);
      osc.frequency.exponentialRampToValueAtTime(20000, now + length);
    } else {
      length = 4;
      tone(120, now, now + length, [{ ch: 0, sign: 1 }, { ch: 1, sign: check === 'in-phase' ? 1 : -1 }]);
    }

    setPlaying(check);
    stopAll = () => {
      for (const n of nodes) {
        try {
          n.stop();
        } catch {
          // Already stopped.
        }
      }
      merger.disconnect();
    };
    endTimer = window.setTimeout(stop, (length + 0.2) * 1000);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="speaker-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="speaker-test">
        <div class="mt-8 space-y-6">
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">Turn your volume down to about a third before you start. The test tones are plain and can be loud on headphones.</p>
          <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {CHECKS.map((c) => (
              <li class="rounded border border-border p-3">
                <button
                  type="button"
                  aria-pressed={playing() === c.id}
                  onClick={() => (playing() === c.id ? stop() : play(c.id))}
                  class={`min-h-11 w-full cursor-pointer rounded px-3 text-sm font-medium ${playing() === c.id ? 'bg-accent text-accent-fg' : 'border border-border bg-surface text-fg'}`}
                >
                  {playing() === c.id ? 'Stop' : 'Play'} {lowerFirst(c.label)}
                </button>
                <p class="m-0 mt-2 text-xs text-muted">{c.note}</p>
              </li>
            ))}
          </ul>
          <Show when={playing()}>
            <p class="m-0 text-sm text-muted" role="status">
              Playing: {CHECKS.find((c) => c.id === playing())!.label}.
            </p>
          </Show>
        </div>
      </Gate>
      <ToolContent route="speaker-test" copy={copy} />
    </main>
  );
}
