import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Button, Switch } from '../lib/zen';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import type { RegexResult } from '@core/regex/run';
import { createRegexRunner } from '@core/regex/runner';
import { groupChoices, groupOf, tidyList, type GroupChoice } from '@core/regex/lists';
import type { AnyToolKey } from '../i18n/routes';

/**
 * The shared body of the regex list tools (match extractor, splitter): a
 * pattern and a text in, a list out, one item per line.
 *
 * Every run goes to the regex worker (core/regex/runner) with a time limit,
 * because a pattern can backtrack for minutes and only terminating its thread
 * stops it. Imports zen, so only tool routes may import it.
 */

const TIME_LIMIT_MS = 1000;

const FLAGS: { flag: string; label: string }[] = [
  { flag: 'i', label: 'Ignore case' },
  { flag: 'm', label: '^ and $ match at each line' },
  { flag: 's', label: '. matches line breaks' },
  { flag: 'u', label: 'Unicode' },
];

const TIMEOUT = `This pattern ran for more than ${TIME_LIMIT_MS / 1000} second on this text and was stopped, so the page would not freeze. That usually means a quantifier inside a quantifier, such as (a+)+ or (\\w*)*, failing near the end of a long line. Make the inner part match one way only, or anchor it.`;

const NO_WORKERS =
  'This browser cannot run background workers. This tool runs every pattern in one, so a pattern that takes minutes can be stopped without freezing the page. Without workers it cannot do that safely, so it does not run. A current Chrome, Firefox, Safari or Edge has workers.';

type Ok = Extract<RegexResult, { ok: true }>;

export default function RegexListTool(props: {
  tool: AnyToolKey;
  mode: 'extract' | 'split';
  pattern: string;
  text: string;
  /** Label of the result box, e.g. "Matches, one per line". */
  outputLabel: string;
  /** "match" and "matches", "piece" and "pieces". */
  noun: [string, string];
  /** A line under the pattern box. */
  patternHint: string;
  /** Default tidying: the splitter drops empty pieces, the extractor keeps everything. */
  tidy?: { trim?: boolean; dropEmpty?: boolean; unique?: boolean };
  /** Mode-only settings, shown under the flags. Given the group choices the current pattern allows. */
  options?: (choices: GroupChoice[], group: () => string, setGroup: (v: string) => void) => JSX.Element;
}) {
  const supported = evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported;
  const id = props.tool;
  const [pattern, setPattern] = createSignal(props.pattern);
  const [flags, setFlags] = createSignal('');
  const [text, setText] = createSignal(props.text);
  const [group, setGroup] = createSignal('n:0');
  const [trim, setTrim] = createSignal(props.tidy?.trim ?? false);
  const [dropEmpty, setDropEmpty] = createSignal(props.tidy?.dropEmpty ?? false);
  const [unique, setUnique] = createSignal(props.tidy?.unique ?? false);
  const [result, setResult] = createSignal<Ok | null>(null);
  const [error, setError] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  let runner: ReturnType<typeof createRegexRunner> | null = null;
  onMount(() => {
    if (!supported) return;
    runner = createRegexRunner(
      () => new Worker(new URL('../core/regex/regex.worker.ts', import.meta.url), { type: 'module' }),
      TIME_LIMIT_MS,
    );
    void run();
  });
  onCleanup(() => runner?.dispose());

  async function run() {
    if (!runner) return;
    setCopied(false);
    if (pattern() === '') {
      setResult(null);
      setError('');
      return;
    }
    // Split ignores g; extract adds it itself. Both want every match, so it is always on.
    const outcome = await runner.run({ pattern: pattern(), flags: `g${flags()}`, text: text(), mode: props.mode, group: groupOf(group()) });
    if (outcome.status === 'superseded') return;
    if (outcome.status !== 'done' || !outcome.result.ok) {
      setResult(null);
      setError(
        outcome.status === 'timeout'
          ? TIMEOUT
          : outcome.status === 'error'
            ? outcome.message
            : outcome.status === 'done' && !outcome.result.ok
              ? outcome.result.error
              : '',
      );
      return;
    }
    setError('');
    setResult(outcome.result);
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on([pattern, flags, text, group], () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), 150);
    }, { defer: true }),
  );
  onCleanup(() => clearTimeout(timer));

  const choices = createMemo(() => {
    const r = result();
    return r ? groupChoices(r.groupCount, r.groupNames) : groupChoices(0, []);
  });
  // A group the edited pattern no longer has falls back to the whole match.
  createEffect(() => {
    if (result() && !choices().some((c) => c.value === group())) setGroup('n:0');
  });

  const raw = createMemo((): (string | undefined)[] => {
    const r = result();
    if (!r) return [];
    if (props.mode === 'split') return r.parts ?? [];
    return r.output ? r.output.split('\n') : [];
  });
  const items = createMemo(() => tidyList(raw(), { trim: trim(), dropEmpty: dropEmpty(), unique: unique() }));
  const output = () => items().join('\n');

  const summary = () => {
    const r = result();
    if (!r) return '';
    const n = items().length;
    const words = (k: number) => `${k.toLocaleString('en')} ${k === 1 ? props.noun[0] : props.noun[1]}`;
    if (props.mode === 'extract' && r.count === 0) return 'No matches.';
    const head = words(n);
    return raw().length !== n ? `${head}, from ${raw().length.toLocaleString('en')} before tidying.` : `${head}.`;
  };

  function toggleFlag(f: string, on: boolean) {
    const set = new Set(flags());
    if (on) set.add(f);
    else set.delete(f);
    setFlags(FLAGS.map((x) => x.flag).filter((x) => set.has(x)).join(''));
  }

  async function copyOutput() {
    await navigator.clipboard.writeText(output());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${id}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) => (
    <label class="flex items-center gap-3 text-sm text-fg">
      <Switch checked={get()} onChange={(v: boolean) => { set(v); setCopied(false); }} />
      {label}
    </label>
  );

  const box = 'box-border h-40 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

  return (
    <Show
      when={supported}
      fallback={
        <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {NO_WORKERS}
        </p>
      }
    >
      <div class="mt-8 space-y-5">
        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <div>
            <label class="mb-1 block text-sm font-medium" for={`${id}-pattern`}>
              Pattern
            </label>
            <div class="flex items-center gap-2">
              <span class="font-mono text-muted" aria-hidden="true">/</span>
              <input
                id={`${id}-pattern`}
                value={pattern()}
                onInput={(e) => setPattern(e.currentTarget.value)}
                spellcheck={false}
                autocomplete="off"
                aria-invalid={error() ? 'true' : undefined}
                aria-describedby={`${id}-pattern-hint${error() ? ` ${id}-error` : ''}`}
                class={`min-h-11 box-border w-full rounded border bg-bg px-3 font-mono text-sm text-fg ${error() ? 'border-danger' : 'border-border'}`}
              />
              <span class="font-mono text-muted" aria-hidden="true">/g{flags()}</span>
            </div>
            <p id={`${id}-pattern-hint`} class="mt-1 text-xs text-muted">
              {props.patternHint}
            </p>
          </div>

          <fieldset class="m-0 border-0 p-0">
            <legend class="mb-1 text-sm font-medium">Flags</legend>
            <div class="flex flex-wrap gap-x-5 gap-y-1">
              <For each={FLAGS}>
                {(f) => (
                  <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={flags().includes(f.flag)} onChange={(e) => toggleFlag(f.flag, e.currentTarget.checked)} />
                    <span>{f.label}</span>
                  </label>
                )}
              </For>
            </div>
          </fieldset>

          {props.options?.(choices(), group, setGroup)}

          <div class="flex flex-wrap gap-x-6 gap-y-3">
            {toggle('Trim spaces', trim, setTrim)}
            {toggle('Drop empty lines', dropEmpty, setDropEmpty)}
            {toggle('Each value once', unique, setUnique)}
          </div>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for={`${id}-text`}>
            Text
          </label>
          <textarea id={`${id}-text`} value={text()} onInput={(e) => setText(e.currentTarget.value)} spellcheck={false} class={box} />
        </div>

        <Show when={error()}>
          <p id={`${id}-error`} class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>

        <Show when={result()}>
          <div>
            <label class="mb-2 block text-sm font-medium" for={`${id}-output`}>
              {props.outputLabel}
            </label>
            <textarea id={`${id}-output`} readOnly value={output()} spellcheck={false} class={box} />
            <p class="mt-1 text-sm text-fg" role="status">
              {summary()}
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => void copyOutput()} disabled={items().length === 0}>
                {copied() ? 'Copied' : 'Copy list'}
              </Button>
              <button
                type="button"
                onClick={download}
                disabled={items().length === 0}
                class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                Download .txt
              </button>
            </div>
          </div>
        </Show>

        <p class="text-xs text-muted">
          Patterns run in your browser's own JavaScript regex engine, in a background worker. A run that takes more
          than {TIME_LIMIT_MS / 1000} second is stopped. Nothing you type is sent anywhere.
        </p>
      </div>
    </Show>
  );
}
