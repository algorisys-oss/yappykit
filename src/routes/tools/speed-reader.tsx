import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/speed-reader';
import { useSeo } from '../../lib/seo';
import { focusIndex, readWords, readingMinutes, wordDelayMs } from '@core/text/rsvp';
import copy from '../../catalogue/speed-reader/copy';

/**
 * Speed Reader (English only; see src/catalogue).
 *
 * One word at a time, centred on its focus letter, at the speed you choose.
 * Space plays and pauses, the arrows step back and forward a few words.
 */

const SPEEDS = [
  { value: '200', label: '200 wpm' },
  { value: '300', label: '300 wpm' },
  { value: '400', label: '400 wpm' },
  { value: '500', label: '500 wpm' },
  { value: '700', label: '700 wpm' },
] as const;
type Speed = (typeof SPEEDS)[number]['value'];

const SAMPLE =
  'Speed reading shows you one word at a time in the same spot, so your eyes never have to move across the page. Most of the time spent reading a page goes on moving the eyes and finding the next line. Take that away and many people can follow text at three or four hundred words a minute. Start slower than feels necessary, and speed up once the words stop feeling rushed.';

const STEP_BACK = 10;

export default function Tool() {
  useSeo('speed-reader', copy);
  const [text, setText] = createSignal(SAMPLE);
  const [speed, setSpeed] = createSignal<Speed>('300');
  const [at, setAt] = createSignal(0);
  const [playing, setPlaying] = createSignal(false);
  let timer = 0;
  onCleanup(() => clearTimeout(timer));

  const words = createMemo(() => readWords(text()));
  const word = () => words()[Math.min(at(), Math.max(0, words().length - 1))] ?? '';
  const minutesLeft = () => readingMinutes(Math.max(0, words().length - at()), Number(speed()));

  const tick = () => {
    if (at() >= words().length - 1) {
      setPlaying(false);
      return;
    }
    setAt(at() + 1);
    timer = window.setTimeout(tick, wordDelayMs(word(), Number(speed())));
  };

  const play = () => {
    if (words().length === 0) return;
    if (at() >= words().length - 1) setAt(0);
    setPlaying(true);
    clearTimeout(timer);
    timer = window.setTimeout(tick, wordDelayMs(word(), Number(speed())));
  };
  const pause = () => {
    setPlaying(false);
    clearTimeout(timer);
  };
  const jump = (by: number) => setAt(Math.max(0, Math.min(words().length - 1, at() + by)));

  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      playing() ? pause() : play();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jump(-STEP_BACK);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      jump(STEP_BACK);
    }
  };

  const parts = () => {
    const w = word();
    const f = focusIndex(w);
    return { before: w.slice(0, f), focus: w.charAt(f), after: w.slice(f + 1) };
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="speed-reader" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <div
          tabindex="0"
          onKeyDown={onKey}
          aria-label="Reader. Space plays and pauses; the arrow keys go back or forward ten words."
          class="relative rounded-lg border border-border bg-bg px-4 py-10 outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-color-primary)]"
        >
          {/* Guide marks above and below the focus column, so the eye stays put. */}
          <div class="pointer-events-none absolute left-1/2 top-3 h-3 w-px bg-border" aria-hidden="true" />
          <div class="pointer-events-none absolute bottom-3 left-1/2 h-3 w-px bg-border" aria-hidden="true" />
          <p class="m-0 grid grid-cols-[1fr_auto_1fr] font-mono text-3xl sm:text-4xl" aria-live="off" data-testid="rsvp-word">
            <span class="text-right text-fg">{parts().before}</span>
            <span class="text-danger">{parts().focus}</span>
            <span class="text-left text-fg">{parts().after}</span>
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button onClick={() => (playing() ? pause() : play())} disabled={words().length === 0}>
            {playing() ? 'Pause' : at() > 0 && at() < words().length - 1 ? 'Resume' : 'Start reading'}
          </Button>
          <button type="button" onClick={() => jump(-STEP_BACK)} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-accent">
            Back {STEP_BACK} words
          </button>
          <button type="button" onClick={() => { pause(); setAt(0); }} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-accent">
            Restart
          </button>
        </div>
        <p class="m-0 text-sm text-muted" role="status">
          Word {Math.min(at() + 1, words().length).toLocaleString('en')} of {words().length.toLocaleString('en')}
          <Show when={words().length > 0}>
            {' '}· about {minutesLeft() < 1 ? `${Math.max(1, Math.round(minutesLeft() * 60))} seconds` : `${Math.round(minutesLeft() * 10) / 10} minutes`} left at {speed()} words a minute
          </Show>
        </p>
        <div class="h-1.5 rounded bg-surface" aria-hidden="true">
          <div class="h-1.5 rounded bg-accent" style={{ width: `${words().length > 1 ? (at() / (words().length - 1)) * 100 : 0}%` }} />
        </div>
        <Pills label="Speed" options={SPEEDS} value={speed()} onChange={setSpeed} />
        <div>
          <label class="mb-2 block text-sm font-medium" for="rsvp-input">Text to read</label>
          <textarea
            id="rsvp-input"
            value={text()}
            onInput={(e) => {
              pause();
              setText(e.currentTarget.value);
              setAt(0);
            }}
            class="box-border h-40 w-full rounded border border-border bg-surface p-3 text-sm text-fg"
          />
        </div>
      </div>
      <ToolContent route="speed-reader" copy={copy} />
    </main>
  );
}
