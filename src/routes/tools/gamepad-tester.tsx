import { createEffect, createMemo, createSignal, For, Show, untrack } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Gate } from '../../components/GenerateTool';
import StickView from '../../components/StickView';
import { Preview } from '../previews/gamepad-tester';
import { useSeo } from '../../lib/seo';
import { useGamepads, rumble, STANDARD_BUTTONS } from '../../lib/gamepad';
import copy from '../../catalogue/gamepad-tester/copy';

/**
 * Gamepad Tester (English only; see src/catalogue).
 *
 * Every button lights while held and stays marked once it has worked, so a
 * full pass ends with a count: "17 of 17 buttons work". Triggers show how far
 * they travel, sticks show where they sit. Nothing is recorded or sent.
 */
export default function Tool() {
  useSeo('gamepad-tester', copy);
  const pads = useGamepads();
  const [chosen, setChosen] = createSignal(0);
  const [seen, setSeen] = createSignal<Record<string, Set<number>>>({});
  const [rumbleNote, setRumbleNote] = createSignal('');

  const pad = createMemo(() => pads().find((p) => p.index === chosen()) ?? pads()[0] ?? null);

  const keyOf = (p: { index: number; id: string }) => `${p.index}:${p.id}`;

  // Marks every button that has been pressed at least once, per controller.
  createEffect(() => {
    const p = pad();
    if (!p) return;
    const prev = untrack(seen)[keyOf(p)] ?? new Set<number>();
    const down = p.buttons.flatMap((b, i) => (b.pressed || b.value > 0.5 ? [i] : []));
    if (down.some((i) => !prev.has(i))) setSeen((s) => ({ ...s, [keyOf(p)]: new Set([...prev, ...down]) }));
  });
  const worked = () => {
    const p = pad();
    return (p && seen()[keyOf(p)]) || new Set<number>();
  };

  const label = (i: number) => (pad()?.mapping === 'standard' ? (STANDARD_BUTTONS[i] ?? `Button ${i}`) : `Button ${i}`);

  async function testRumble() {
    const p = pad();
    if (!p) return;
    try {
      setRumbleNote((await rumble(p.index)) ? 'Both motors should have buzzed for just over half a second.' : 'This controller or browser does not offer vibration to web pages.');
    } catch {
      setRumbleNote('The browser refused the vibration request.');
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gamepad-tester" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="gamepad-tester">
        <div class="mt-8 space-y-6">
          <Show
            when={pad()}
            fallback={
              <p class="rounded border border-border bg-surface p-4 text-sm text-fg" role="status">
                Connect a controller by USB or Bluetooth, then press any button on it. Browsers only show a controller to a page after it has been pressed.
              </p>
            }
          >
            {(p) => (
              <>
                <Show when={pads().length > 1}>
                  <div class="flex flex-wrap gap-2" role="group" aria-label="Controller">
                    <For each={pads()}>
                      {(o) => (
                        <button
                          type="button"
                          aria-pressed={o.index === p().index}
                          onClick={() => setChosen(o.index)}
                          class={`min-h-9 cursor-pointer rounded-full border px-3 text-xs font-medium ${o.index === p().index ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg'}`}
                        >
                          Controller {o.index + 1}
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
                <p class="m-0 break-words text-sm text-fg" role="status">
                  <span class="font-medium">{p().id}</span>
                  <br />
                  <span class="text-muted">
                    {p().buttons.length} buttons, {p().axes.length} axes, {p().mapping === 'standard' ? 'standard layout' : 'layout unknown to the browser, so buttons are numbered'}. {worked().size} of {p().buttons.length} buttons have worked so far.
                  </span>
                </p>

                <div class="flex flex-wrap justify-center gap-6">
                  <StickView label="Left stick" x={p().axes[0] ?? 0} y={p().axes[1] ?? 0} />
                  <Show when={p().axes.length >= 4}>
                    <StickView label="Right stick" x={p().axes[2] ?? 0} y={p().axes[3] ?? 0} />
                  </Show>
                </div>

                <ul class="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">
                  <For each={p().buttons}>
                    {(b, i) => (
                      <li
                        class={`rounded border p-2 text-xs ${b.pressed ? 'border-accent bg-accent text-accent-fg' : worked().has(i()) ? 'border-success bg-success-soft text-fg' : 'border-border bg-surface text-fg'}`}
                        data-pressed={b.pressed ? 'true' : 'false'}
                      >
                        <span class="flex items-center justify-between gap-2">
                          <span>{label(i())}</span>
                          <span class="font-mono">{b.value.toFixed(2)}</span>
                        </span>
                        <span class="mt-1 block h-1.5 rounded bg-bg">
                          <span class="block h-1.5 rounded bg-accent" style={{ width: `${Math.round(b.value * 100)}%` }} />
                        </span>
                      </li>
                    )}
                  </For>
                </ul>

                <Show when={p().axes.length > 4}>
                  <p class="m-0 font-mono text-xs text-muted">
                    Other axes: {p().axes.slice(4).map((a, i) => `${i + 4}: ${a.toFixed(2)}`).join(' · ')}
                  </p>
                </Show>

                <div class="space-y-2">
                  <Button onClick={() => void testRumble()} disabled={!p().canVibrate}>
                    Test vibration
                  </Button>
                  <p class="m-0 text-xs text-muted" role="status">
                    {rumbleNote() || (p().canVibrate ? 'Buzzes both motors once.' : 'This controller or browser does not offer vibration to web pages.')}
                  </p>
                </div>
              </>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="gamepad-tester" copy={copy} />
    </main>
  );
}
