import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/typing-test';
import { useSeo } from '../../lib/seo';
import { practiceText, scoreTyping, type TypingScore } from '@core/text/typing';
import copy from '../../catalogue/typing-test/copy';

/**
 * Typing Test (English only; see src/catalogue).
 *
 * Common words, a timer that starts on the first key, and the standard score:
 * net words per minute from correct characters, plus accuracy. Each letter is
 * marked right or wrong as you go.
 */

const DURATIONS = [
  { value: '15', label: '15 seconds' },
  { value: '30', label: '30 seconds' },
  { value: '60', label: '1 minute' },
  { value: '120', label: '2 minutes' },
] as const;
type Duration = (typeof DURATIONS)[number]['value'];

/** A rate over the first moment swings wildly (two letters in 0.1 s is 240 wpm), so the live figure waits. */
const LIVE_AFTER_MS = 2000;

/** Enough words that nobody runs out: 200 wpm for the whole run. */
const wordsFor = (seconds: number) => Math.ceil((200 * seconds) / 60) + 10;

export default function Tool() {
  useSeo('typing-test', copy);
  const [duration, setDuration] = createSignal<Duration>('30');
  const [target, setTarget] = createSignal(practiceText(wordsFor(30)));
  const [typed, setTyped] = createSignal('');
  const [startedAt, setStartedAt] = createSignal(0);
  const [left, setLeft] = createSignal(30_000);
  const [result, setResult] = createSignal<TypingScore | null>(null);
  let timer = 0;
  let input: HTMLTextAreaElement | undefined;
  onCleanup(() => clearInterval(timer));

  const ms = () => Number(duration()) * 1000;
  const running = () => startedAt() > 0 && !result();

  const reset = (d: Duration = duration()) => {
    clearInterval(timer);
    setDuration(d);
    setTarget(practiceText(wordsFor(Number(d))));
    setTyped('');
    setStartedAt(0);
    setLeft(Number(d) * 1000);
    setResult(null);
    input?.focus();
  };

  const finish = () => {
    clearInterval(timer);
    setResult(scoreTyping(target(), typed(), ms()));
  };

  const onInput = (value: string) => {
    if (result()) return;
    if (!startedAt()) {
      const t = performance.now();
      setStartedAt(t);
      timer = window.setInterval(() => {
        const remaining = ms() - (performance.now() - t);
        setLeft(Math.max(0, remaining));
        if (remaining <= 0) finish();
      }, 100);
    }
    setTyped(value.slice(0, target().length));
    if (value.length >= target().length) finish();
  };

  const live = createMemo(() => (running() ? scoreTyping(target(), typed(), ms() - left()) : null));

  // Only the stretch around the caret is drawn: a few hundred spans, not the whole two-minute text.
  const windowStart = () => {
    const at = typed().length;
    const lineStart = target().lastIndexOf(' ', Math.max(0, at - 60));
    return lineStart < 0 ? 0 : lineStart + 1;
  };
  const visible = () => {
    const start = windowStart();
    const end = target().lastIndexOf(' ', start + 260);
    return [...target().slice(start, end > start ? end : start + 260)].map((ch, k) => ({ ch, i: start + k }));
  };
  const charClass = (i: number) => {
    const t = typed();
    if (i === t.length) return 'border-b-2 border-accent text-fg';
    if (i > t.length) return 'text-muted';
    return t[i] === target()[i] ? 'text-fg' : 'bg-danger-soft text-danger';
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="typing-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <Pills label="Length" options={DURATIONS} value={duration()} onChange={(d) => reset(d)} />
        <div class="flex items-baseline justify-between text-sm" role="status">
          <span class="font-mono text-2xl font-bold text-fg">{Math.ceil(left() / 1000)}s</span>
          <span class="text-muted">
            {result() ? 'Finished' : running() ? (ms() - left() >= LIVE_AFTER_MS ? `${live()?.wpm ?? 0} wpm · ${live()?.accuracy ?? 100}% accuracy` : 'Go!') : 'The clock starts when you type the first letter.'}
          </span>
        </div>
        <div class="rounded-lg border border-border bg-bg p-4 font-mono text-lg leading-loose" aria-hidden="true" data-testid="typing-target" onClick={() => input?.focus()}>
          <For each={visible()}>{(c) => <span class={charClass(c.i)}>{c.ch}</span>}</For>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium" for="typing-input">Type the words above</label>
          <textarea
            id="typing-input"
            ref={input}
            value={typed()}
            onInput={(e) => onInput(e.currentTarget.value)}
            onPaste={(e) => e.preventDefault()}
            disabled={!!result()}
            autocomplete="off"
            autocapitalize="off"
            spellcheck={false}
            rows={2}
            class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-base text-fg disabled:opacity-60"
          />
        </div>
        <Show when={result()}>
          {(r) => (
            <div class="space-y-3" role="status">
              <dl class="m-0 grid grid-cols-3 gap-3 text-center text-sm">
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Speed</dt>
                  <dd class="m-0 font-mono text-2xl font-bold text-fg">{r().wpm} wpm</dd>
                </div>
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Accuracy</dt>
                  <dd class="m-0 font-mono text-2xl font-bold text-fg">{r().accuracy}%</dd>
                </div>
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Mistakes</dt>
                  <dd class="m-0 font-mono text-2xl font-bold text-fg">{r().errors}</dd>
                </div>
              </dl>
              <p class="m-0 text-xs text-muted">
                {r().typed.toLocaleString('en')} characters typed, {r().correct.toLocaleString('en')} correct, in {Number(duration())} seconds. Raw speed counting mistakes: {r().rawWpm} wpm.
              </p>
            </div>
          )}
        </Show>
        <Button onClick={() => reset()}>{result() ? 'Try again with new words' : 'New words'}</Button>
      </div>
      <ToolContent route="typing-test" copy={copy} />
    </main>
  );
}
