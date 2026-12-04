import { createEffect, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/find-replace';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { buildSearch, looksSlow } from '@core/text/find-replace';
import { createRegexRunner } from '@core/regex/runner';
import copy from '../../catalogue/find-replace/copy';

const TIME_LIMIT_MS = 2000;
/**
 * The worker's time limit is what stops a runaway pattern. This cap is for the
 * page: a result box holding more than this gets slow to type next to.
 */
const MAX_TEXT_CHARS = 5_000_000;

const n = (x: number) => x.toLocaleString('en');
const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg';
const boxClass = 'h-48 box-border w-full rounded border border-border bg-surface p-3 text-sm text-fg';

type View =
  | { kind: 'idle' }
  | { kind: 'done'; output: string; count: number }
  | { kind: 'error'; message: string };

/** Find and Replace (English only; see src/catalogue). */
export default function Tool() {
  useSeo('find-replace', copy);
  const supported = evaluate(capabilitiesFor('find-replace'), detectCapabilities()).supported;

  const [text, setText] = createSignal('');
  const [find, setFind] = createSignal('');
  const [replaceWith, setReplaceWith] = createSignal('');
  const [regex, setRegex] = createSignal(false);
  const [matchCase, setMatchCase] = createSignal(false);
  const [wholeWord, setWholeWord] = createSignal(false);
  const [view, setView] = createSignal<View>({ kind: 'idle' });
  const [copied, setCopied] = createSignal(false);

  let runner: ReturnType<typeof createRegexRunner> | null = null;
  onMount(() => {
    if (!supported) return;
    runner = createRegexRunner(
      () => new Worker(new URL('../../core/regex/regex.worker.ts', import.meta.url), { type: 'module' }),
      TIME_LIMIT_MS,
    );
  });
  onCleanup(() => runner?.dispose());

  async function run() {
    if (!runner) return;
    setCopied(false);
    if (text().length > MAX_TEXT_CHARS) {
      setView({
        kind: 'error',
        message: `That is ${n(text().length)} characters. This tool takes up to ${n(MAX_TEXT_CHARS)} at a time: split the text and run it in parts.`,
      });
      return;
    }
    const built = buildSearch(find(), replaceWith(), { regex: regex(), matchCase: matchCase(), wholeWord: wholeWord() });
    if ('error' in built) {
      setView(built.error ? { kind: 'error', message: built.error } : { kind: 'idle' });
      return;
    }
    const outcome = await runner.run({ ...built, text: text(), mode: 'replace' });
    if (outcome.status === 'superseded') return;
    if (outcome.status === 'timeout') {
      setView({
        kind: 'error',
        message: `This search ran for more than ${TIME_LIMIT_MS / 1000} seconds and was stopped. With a regular expression that usually means a repeat inside a repeat, such as (a+)+ or (\\w*)*, failing near the end of a long line. Make the inner part match one way only, or anchor it.`,
      });
      return;
    }
    if (outcome.status === 'error') {
      setView({ kind: 'error', message: outcome.message });
      return;
    }
    const r = outcome.result;
    setView(r.ok ? { kind: 'done', output: r.output ?? '', count: r.count } : { kind: 'error', message: r.error });
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on([text, find, replaceWith, regex, matchCase, wholeWord], () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), 150);
    }, { defer: true }),
  );
  onCleanup(() => clearTimeout(timer));

  const done = () => {
    const v = view();
    return v.kind === 'done' ? v : null;
  };
  const errorMessage = () => {
    const v = view();
    return v.kind === 'error' ? v.message : '';
  };
  const summary = (count: number) =>
    count === 0
      ? 'No matches. The text is unchanged.'
      : `${n(count)}${count >= 1_000_000 ? '+' : ''} ${count === 1 ? 'match' : 'matches'} replaced.`;

  async function copyOutput() {
    const v = done();
    if (!v) return;
    await navigator.clipboard.writeText(v.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const v = done();
    if (!v) return;
    const url = URL.createObjectURL(new Blob([v.output], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'find-replace.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const toggle = (label: string, value: () => boolean, set: (v: boolean) => void) => (
    <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-fg">
      <input type="checkbox" checked={value()} onChange={(e) => set(e.currentTarget.checked)} />
      {label}
    </label>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="find-replace" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <Show
        when={supported}
        fallback={
          <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            This browser cannot run background workers. Every search runs in one, so a pattern that takes minutes
            can be stopped without freezing the page. Without workers it cannot do that safely, so it does not run
            at all. A current Chrome, Firefox, Safari or Edge has workers.
          </p>
        }
      >
        <div class="mt-8 space-y-5">
          <div>
            <label class="mb-2 block text-sm font-medium" for="fr-text">
              Text
            </label>
            <textarea id="fr-text" value={text()} onInput={(e) => setText(e.currentTarget.value)} spellcheck={false} class={boxClass} />
          </div>

          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-sm font-medium" for="fr-find">
                  Find
                </label>
                <input
                  id="fr-find"
                  value={find()}
                  onInput={(e) => setFind(e.currentTarget.value)}
                  spellcheck={false}
                  autocomplete="off"
                  class={inputClass}
                />
              </div>
              <div>
                <label class="mb-1 block text-sm font-medium" for="fr-replace">
                  Replace with
                </label>
                <input
                  id="fr-replace"
                  value={replaceWith()}
                  onInput={(e) => setReplaceWith(e.currentTarget.value)}
                  spellcheck={false}
                  autocomplete="off"
                  aria-describedby="fr-replace-hint"
                  class={inputClass}
                />
              </div>
            </div>
            <div class="flex flex-wrap gap-x-5">
              {toggle('Match case', matchCase, setMatchCase)}
              {toggle('Whole words only', wholeWord, setWholeWord)}
              {toggle('Regular expression', regex, setRegex)}
            </div>
            <p id="fr-replace-hint" class="m-0 text-xs text-muted">
              {regex()
                ? 'In the replacement, $1 is the first group, $& the whole match and $$ a dollar sign. ^ and $ mean the start and end of a line.'
                : 'Both boxes are taken literally: a dot is a dot and $5 is five dollars. Leave Replace with empty to delete every match.'}
            </p>
            <Show when={regex() && looksSlow(find())}>
              <p class="m-0 rounded border border-border bg-bg p-3 text-sm text-fg" role="note">
                This pattern repeats a group that itself repeats, the shape that can take minutes on text that almost
                matches. It runs with a {TIME_LIMIT_MS / 1000} second limit, so the page will not freeze, but a
                simpler pattern may be safer.
              </p>
            </Show>
          </div>

          <Show when={errorMessage()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {errorMessage()}
            </p>
          </Show>

          <div>
            <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <label class="block text-sm font-medium" for="fr-output">
                Result
              </label>
              <p class="m-0 text-sm text-fg" role="status">
                {done() ? summary(done()!.count) : ''}
              </p>
            </div>
            <textarea id="fr-output" readOnly value={done()?.output ?? ''} spellcheck={false} class={boxClass} />
          </div>

          <div class="flex flex-wrap gap-2">
            <Button onClick={() => void copyOutput()} disabled={!done() || done()!.output === ''}>
              {copied() ? 'Copied' : 'Copy result'}
            </Button>
            <button
              type="button"
              onClick={download}
              disabled={!done() || done()!.output === ''}
              class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download .txt
            </button>
          </div>
        </div>
      </Show>
      <ToolContent route="find-replace" copy={copy} />
    </main>
  );
}
