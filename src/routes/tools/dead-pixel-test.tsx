import { createSignal, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/dead-pixel-test';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/dead-pixel-test/copy';

/**
 * Dead Pixel Test (English only; see src/catalogue).
 *
 * The screen filled with one solid colour at a time. A dead pixel stays black
 * on white, a stuck one stays lit on black, and a sub-pixel fault shows on red,
 * green or blue. Nothing flashes: the colour only changes when you ask.
 *
 * These colours are the test itself, pure primaries and full black and white,
 * so they are written out here rather than taken from the theme.
 */
const COLOURS = [
  { name: 'Black', value: '#000000', look: 'lit dots: stuck pixels' },
  { name: 'White', value: '#ffffff', look: 'dark dots: dead pixels' },
  { name: 'Red', value: '#ff0000', look: 'dots that are not red' },
  { name: 'Green', value: '#00ff00', look: 'dots that are not green' },
  { name: 'Blue', value: '#0000ff', look: 'dots that are not blue' },
  { name: 'Grey', value: '#808080', look: 'uneven patches: backlight bleed or clouding' },
] as const;

export default function Tool() {
  useSeo('dead-pixel-test', copy);
  const [index, setIndex] = createSignal<number | null>(null);
  const [hint, setHint] = createSignal(true);
  let overlay: HTMLDivElement | undefined;
  let hintTimer = 0;

  const showHint = () => {
    setHint(true);
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => setHint(false), 2500);
  };

  const step = (by: number) => {
    const i = index();
    if (i === null) return;
    setIndex((i + by + COLOURS.length) % COLOURS.length);
    showHint();
  };

  const stop = () => {
    setIndex(null);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFullscreenChange);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Escape') stop();
  };

  const onFullscreenChange = () => {
    // Leaving full screen with the browser's own Esc ends the test too.
    if (!document.fullscreenElement && index() !== null) stop();
  };

  async function start() {
    setIndex(0);
    showHint();
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    try {
      await overlay?.requestFullscreen?.();
    } catch {
      // Without full screen (iPhone Safari) the colour still fills the window.
    }
  }

  onCleanup(() => {
    clearTimeout(hintTimer);
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFullscreenChange);
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="dead-pixel-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-4">
        <p class="m-0 text-sm text-fg">The test fills the whole screen with {COLOURS.length} colours in turn: {COLOURS.map((c) => c.name.toLowerCase()).join(', ')}. Click or press the right arrow for the next colour, the left arrow to go back, and Esc to finish.</p>
        <Button onClick={() => void start()}>Start the full-screen test</Button>
      </div>

      <div
        ref={overlay}
        class={index() === null ? 'hidden' : 'fixed inset-0 z-50 cursor-pointer'}
        style={{ background: index() === null ? undefined : COLOURS[index()!]!.value }}
        onClick={() => step(1)}
        role="dialog"
        aria-modal="true"
        aria-label="Dead pixel test"
      >
        <Show when={index() !== null && hint()}>
          <div class="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded bg-bg px-4 py-2 text-center text-sm text-fg shadow">
            {COLOURS[index()!]!.name} ({index()! + 1} of {COLOURS.length}): look for {COLOURS[index()!]!.look}.
            <br />
            Click or → for next, ← back, Esc to finish.
          </div>
        </Show>
        <Show when={index() !== null}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stop();
            }}
            class="absolute right-3 top-3 min-h-11 cursor-pointer rounded bg-bg px-3 text-sm text-fg opacity-60 hover:opacity-100"
          >
            Finish
          </button>
        </Show>
      </div>
      <ToolContent route="dead-pixel-test" copy={copy} />
    </main>
  );
}
