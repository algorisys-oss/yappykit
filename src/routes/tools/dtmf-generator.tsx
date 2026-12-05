import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToneShell, { type MakeVoice } from '../../components/ToneShell';
import { GhostButton, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/dtmf-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatHz } from '@core/audio/notes';
import { dtmfPair, dtmfTimeline, KEYPAD, parseDialString } from '@core/audio/dtmf';
import copy from '../../catalogue/dtmf-generator/copy';

/**
 * DTMF Generator (English only; see src/catalogue).
 *
 * Each key is two oscillators booked at exact times on the audio clock, with
 * a few milliseconds of fade so the tones do not click at their edges.
 */

const EDGE_S = 0.005;
/** Typed input past this is not a phone number; the cap keeps the schedule small. */
const MAX_KEYS = 64;

export default function Tool() {
  useSeo('dtmf-generator', copy);
  const [text, setText] = createSignal('');
  const parsed = createMemo(() => parseDialString(text()));
  const keys = () => parsed().keys.slice(0, MAX_KEYS);
  const timeline = createMemo(() => dtmfTimeline(keys()));

  const make: MakeVoice = (ctx, out, at) => {
    const oscs: OscillatorNode[] = [];
    for (const tone of timeline().tones) {
      const env = ctx.createGain();
      const t0 = at + tone.start;
      const t1 = at + tone.end;
      env.gain.setValueAtTime(0, t0);
      env.gain.linearRampToValueAtTime(1, t0 + EDGE_S);
      env.gain.setValueAtTime(1, t1 - EDGE_S);
      env.gain.linearRampToValueAtTime(0, t1);
      env.connect(out);
      for (const f of [tone.low, tone.high]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        g.gain.value = 0.3;
        o.connect(g).connect(env);
        o.start(t0);
        o.stop(t1);
        oscs.push(o);
      }
    }
    return { stop: (t) => oscs.forEach((o) => o.stop(Math.max(t, 0))) };
  };

  const slug = () => keys().join('').replace(/\*/g, 'star').replace(/#/g, 'hash').slice(0, 32);
  const add = (k: string) => setText((t) => t + k);
  const pad = KEYPAD.map((row) => row.slice(0, 3));

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="dtmf-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <ToneShell
          tool="dtmf-generator"
          make={make}
          params={() => keys().join('')}
          ends={() => timeline().duration}
          channels={1}
          blocked={() => (keys().length ? '' : 'Type a number or press the keys first.')}
          fileName={() => `dtmf-${slug()}.wav`}
        >
          <div class="grid gap-6 sm:grid-cols-[1fr_auto]">
            <div class="space-y-3">
              <TextField id="dtmf-number" label="Phone number" value={text()} onInput={setText} placeholder="+1 800 555 0199" mono />
              <Show when={parsed().ignored.length}>
                <p class="m-0 text-xs text-muted">Skipped, not on a keypad: {[...new Set(parsed().ignored)].join(' ')}</p>
              </Show>
              <Show when={parsed().keys.length > MAX_KEYS}>
                <p class="m-0 text-xs text-muted">Only the first {MAX_KEYS} keys are played.</p>
              </Show>
              <GhostButton onClick={() => setText('')} disabled={!text()}>
                Clear
              </GhostButton>
            </div>
            <div class="grid grid-cols-3 gap-2 self-start" role="group" aria-label="Keypad">
              <For each={pad.flat()}>
                {(k) => (
                  <button
                    type="button"
                    aria-label={`Add ${k}`}
                    onClick={() => add(k)}
                    class="min-h-11 min-w-14 cursor-pointer rounded border border-border bg-surface font-mono text-lg text-fg hover:border-accent"
                  >
                    {k}
                  </button>
                )}
              </For>
            </div>
          </div>

          <Show when={keys().length}>
            <div role="status">
              <p class="mb-2 mt-0 text-sm font-medium">
                {keys().length} {keys().length === 1 ? 'key' : 'keys'}, {timeline().duration.toFixed(2)} s
              </p>
              <ul class="m-0 grid list-none gap-1 p-0 font-mono text-sm text-fg sm:grid-cols-2">
                <For each={timeline().tones.slice(0, 16)}>
                  {(t) => (
                    <li>
                      <span class="inline-block w-6 font-bold">{t.key}</span> {formatHz(t.low)} + {formatHz(t.high)}
                    </li>
                  )}
                </For>
              </ul>
              <Show when={timeline().tones.length > 16}>
                <p class="m-0 mt-1 text-xs text-muted">and {timeline().tones.length - 16} more</p>
              </Show>
            </div>
          </Show>

          <details class="text-sm">
            <summary class="cursor-pointer font-medium">The full frequency table</summary>
            <table class="mt-3 border-collapse font-mono text-xs">
              <thead>
                <tr>
                  <th class="border border-border p-2" />
                  <For each={KEYPAD[0]}>{(k) => <th class="border border-border p-2">{formatHz(dtmfPair(k)!.high)}</th>}</For>
                </tr>
              </thead>
              <tbody>
                <For each={KEYPAD}>
                  {(row) => (
                    <tr>
                      <th class="border border-border p-2">{formatHz(dtmfPair(row[0])!.low)}</th>
                      <For each={row}>{(k) => <td class="border border-border p-2 text-center">{k}</td>}</For>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
            <p class="mb-0 mt-2 text-xs text-muted">
              A to D are on military and some radio keypads, not on phones. A typed letter dials its phone digit instead, so 1-800-FLOWERS works.
            </p>
          </details>
        </ToneShell>
      </div>
      <ToolContent route="dtmf-generator" copy={copy} />
    </main>
  );
}
