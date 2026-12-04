import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { RegexTesterPreview } from '../devtool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { highlightSegments, MAX_MATCHES, type RegexMode, type RegexResult } from '@core/regex/run';
import { createRegexRunner } from '@core/regex/runner';
import copy from '../../catalogue/regex-tester/copy';

const TIME_LIMIT_MS = 1000;

const MODES: { value: RegexMode; label: string }[] = [
  { value: 'match', label: 'Match' },
  { value: 'replace', label: 'Replace' },
  { value: 'extract', label: 'Extract' },
  { value: 'split', label: 'Split' },
];

const FLAGS: { flag: string; label: string }[] = [
  { flag: 'g', label: 'g: every match' },
  { flag: 'i', label: 'i: ignore case' },
  { flag: 'm', label: 'm: ^ and $ per line' },
  { flag: 's', label: 's: . matches newlines' },
  { flag: 'u', label: 'u: Unicode' },
  { flag: 'y', label: 'y: sticky' },
];

const inputClass = 'min-h-11 box-border w-full rounded border bg-bg px-3 font-mono text-sm text-fg';
const selectClass = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';
const count = (n: number) => n.toLocaleString('en');

type View =
  | { kind: 'idle' }
  | { kind: 'result'; result: Extract<RegexResult, { ok: true }>; text: string }
  | { kind: 'error'; message: string };

/** Regex Tester (English only; see src/catalogue). */
export default function Tool() {
  useSeo('regex-tester', copy);
  const supported = evaluate(capabilitiesFor('regex-tester'), detectCapabilities()).supported;

  const [pattern, setPattern] = createSignal('(?<year>\\d{4})-(\\d{2})-(\\d{2})');
  const [flags, setFlags] = createSignal('g');
  const [text, setText] = createSignal('Invoices dated 2024-03-15 and 2024-11-02 are overdue. 2025-01-07 is not.');
  const [mode, setMode] = createSignal<RegexMode>('match');
  const [replacement, setReplacement] = createSignal('$<year>/$2/$3');
  const [group, setGroup] = createSignal('n:0');
  const [view, setView] = createSignal<View>({ kind: 'idle' });
  const [copied, setCopied] = createSignal(false);

  let runner: ReturnType<typeof createRegexRunner> | null = null;
  onMount(() => {
    if (!supported) return;
    runner = createRegexRunner(
      () => new Worker(new URL('../../core/regex/regex.worker.ts', import.meta.url), { type: 'module' }),
      TIME_LIMIT_MS,
    );
    run();
  });
  onCleanup(() => runner?.dispose());

  function toggleFlag(f: string, on: boolean) {
    const set = new Set(flags());
    if (on) set.add(f);
    else set.delete(f);
    setFlags(FLAGS.map((x) => x.flag).filter((x) => set.has(x)).join(''));
  }

  async function run() {
    if (!runner) return;
    setCopied(false);
    if (pattern() === '') {
      setView({ kind: 'idle' });
      return;
    }
    const g = group();
    const req = {
      pattern: pattern(),
      flags: flags(),
      text: text(),
      mode: mode(),
      replacement: replacement(),
      group: g.startsWith('s:') ? g.slice(2) : Number(g.slice(2)),
    };
    const outcome = await runner.run(req);
    if (outcome.status === 'superseded') return;
    if (outcome.status === 'timeout') {
      setView({
        kind: 'error',
        message: `This pattern ran for more than ${TIME_LIMIT_MS / 1000} second on this text and was stopped. That usually means catastrophic backtracking: a quantifier inside a quantifier, such as (a+)+ or (\\w*)*, failing near the end of a long line. Make the inner part match one way only, or anchor it.`,
      });
      return;
    }
    if (outcome.status === 'error') {
      setView({ kind: 'error', message: outcome.message });
      return;
    }
    const r = outcome.result;
    setView(r.ok ? { kind: 'result', result: r, text: req.text } : { kind: 'error', message: r.error });
  }

  // A short pause after typing, so each keystroke does not start a run of its own.
  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on([pattern, flags, text, mode, replacement, group], () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), 150);
    }, { defer: true }),
  );
  onCleanup(() => clearTimeout(timer));

  const result = () => {
    const v = view();
    return v.kind === 'result' ? v : null;
  };

  const errorMessage = () => {
    const v = view();
    return v.kind === 'error' ? v.message : '';
  };

  const groupOptions = createMemo(() => {
    const r = result()?.result;
    const opts = [{ value: 'n:0', label: 'Whole match' }];
    if (!r) return opts;
    for (let i = 1; i <= r.groupCount; i++) opts.push({ value: `n:${i}`, label: `Group ${i}` });
    for (const name of r.groupNames) opts.push({ value: `s:${name}`, label: `Group <${name}>` });
    return opts;
  });

  // A group that the edited pattern no longer has falls back to the whole match.
  createEffect(() => {
    if (result() && !groupOptions().some((o) => o.value === group())) setGroup('n:0');
  });

  const output = () => {
    const r = result()?.result;
    if (!r) return '';
    if (r.parts) return r.parts.join('\n');
    return r.output ?? '';
  };

  async function copyOutput() {
    await navigator.clipboard.writeText(output());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const summary = (r: Extract<RegexResult, { ok: true }>) => {
    if (r.count === 0) return 'No matches.';
    const n = r.count === 1 ? '1 match' : `${count(r.count)}${r.count >= 1_000_000 ? '+' : ''} matches`;
    const listed = r.truncated ? ` The first ${count(MAX_MATCHES)} are listed below.` : '';
    const groups = r.groupCount ? ` ${r.groupCount} capture ${r.groupCount === 1 ? 'group' : 'groups'}.` : '';
    return `${n}.${groups}${listed}`;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="regex-tester" preview={RegexTesterPreview}>
        {copy.heroNote}
      </ToolHero>

      <Show
        when={supported}
        fallback={
          <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            This browser cannot run background workers. The tester runs every pattern in one, so a pattern that
            takes minutes can be stopped without freezing the page. Without workers it cannot do that safely, so
            it does not run at all. A current Chrome, Firefox, Safari or Edge has workers.
          </p>
        }
      >
        <div class="mt-8 space-y-5">
          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <div>
              <label class="mb-1 block text-sm font-medium" for="regex-pattern">
                Pattern
              </label>
              <div class="flex items-center gap-2">
                <span class="font-mono text-muted" aria-hidden="true">/</span>
                <input
                  id="regex-pattern"
                  value={pattern()}
                  onInput={(e) => setPattern(e.currentTarget.value)}
                  spellcheck={false}
                  autocomplete="off"
                  aria-invalid={view().kind === 'error' ? 'true' : undefined}
                  aria-describedby={view().kind === 'error' ? 'regex-error' : undefined}
                  class={`${inputClass} ${view().kind === 'error' ? 'border-danger' : 'border-border'}`}
                />
                <span class="font-mono text-muted" aria-hidden="true">/{flags()}</span>
              </div>
            </div>

            <fieldset class="m-0 border-0 p-0">
              <legend class="mb-1 text-sm font-medium">Flags</legend>
              <div class="flex flex-wrap gap-x-5 gap-y-2">
                <For each={FLAGS}>
                  {(f) => (
                    <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={flags().includes(f.flag)}
                        onChange={(e) => toggleFlag(f.flag, e.currentTarget.checked)}
                      />
                      <span>{f.label}</span>
                    </label>
                  )}
                </For>
              </div>
            </fieldset>

            <div class="flex flex-wrap items-center gap-3">
              <SegmentedControl aria-label="What to do with the matches" options={MODES} value={mode()} onChange={setMode} />
            </div>

            <Show when={mode() === 'replace'}>
              <div>
                <label class="mb-1 block text-sm font-medium" for="regex-replacement">
                  Replace with
                </label>
                <input
                  id="regex-replacement"
                  value={replacement()}
                  onInput={(e) => setReplacement(e.currentTarget.value)}
                  spellcheck={false}
                  autocomplete="off"
                  aria-describedby="regex-replacement-hint"
                  class={`${inputClass} border-border`}
                />
                <p id="regex-replacement-hint" class="mt-1 text-xs text-muted">
                  $1 is the first group, $&lt;name&gt; a named group, $&amp; the whole match and $$ a dollar sign.
                  Without the g flag only the first match is replaced.
                </p>
              </div>
            </Show>

            <Show when={mode() === 'extract'}>
              <div>
                <label class="mb-1 block text-sm font-medium" for="regex-group">
                  Extract
                </label>
                <select id="regex-group" class={selectClass} value={group()} onChange={(e) => setGroup(e.currentTarget.value)}>
                  <For each={groupOptions()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                </select>
                <p class="mt-1 text-xs text-muted">One line per match, even without the g flag.</p>
              </div>
            </Show>
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium" for="regex-text">
              Test text
            </label>
            <textarea
              id="regex-text"
              value={text()}
              onInput={(e) => setText(e.currentTarget.value)}
              spellcheck={false}
              class="h-40 box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
            />
          </div>

          <Show when={errorMessage()}>
            <p id="regex-error" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {errorMessage()}
            </p>
          </Show>

          <Show when={view().kind === 'idle'}>
            <p class="text-sm text-muted">Type a pattern to see what it matches.</p>
          </Show>

          <Show when={result()}>
            {(v) => (
              <div class="space-y-5">
                <p class="text-sm font-medium text-fg" role="status">
                  {summary(v().result)}
                </p>

                <Show when={v().result.count > 0}>
                  <div>
                    <h2 class="mb-2 text-sm font-medium">Matches in the text</h2>
                    <pre class="m-0 max-h-72 overflow-auto whitespace-pre-wrap break-all rounded border border-border bg-surface p-3 font-mono text-sm text-fg">
                      <For each={highlightSegments(v().text, v().result.matches)}>
                        {(s) =>
                          s.match === -1 ? (
                            s.text
                          ) : (
                            <mark class="rounded-sm bg-accent-soft text-fg underline decoration-accent decoration-2 underline-offset-2" title={`Match ${s.match + 1}`}>
                              {s.text}
                            </mark>
                          )
                        }
                      </For>
                    </pre>
                  </div>
                </Show>

                <Show when={mode() !== 'match'}>
                  <div>
                    <label class="mb-2 block text-sm font-medium" for="regex-output">
                      {mode() === 'replace' ? 'Text after replacing' : mode() === 'extract' ? 'Extracted values' : 'Pieces, one per line'}
                    </label>
                    <textarea
                      id="regex-output"
                      readOnly
                      value={output()}
                      spellcheck={false}
                      class="h-40 box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
                    />
                    <div class="mt-2">
                      <Button onClick={() => void copyOutput()}>{copied() ? 'Copied' : 'Copy result'}</Button>
                    </div>
                  </div>
                </Show>

                <Show when={v().result.matches.length > 0}>
                  <div class="overflow-x-auto rounded border border-border">
                    <table class="w-full text-sm">
                      <thead>
                        <tr class="border-b border-border bg-surface text-start">
                          <th class="px-3 py-2 text-start font-medium text-muted">#</th>
                          <th class="px-3 py-2 text-start font-medium text-muted">At</th>
                          <th class="px-3 py-2 text-start font-medium text-muted">Match</th>
                          <Show when={v().result.groupCount > 0}>
                            <th class="px-3 py-2 text-start font-medium text-muted">Groups</th>
                          </Show>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={v().result.matches.slice(0, 200)}>
                          {(m, i) => (
                            <tr class="border-b border-border last:border-0 align-top">
                              <td class="px-3 py-2 text-muted">{i() + 1}</td>
                              <td class="px-3 py-2 font-mono text-muted">{m.index}</td>
                              <td class="break-all px-3 py-2 font-mono text-fg">{m.text === '' ? '(empty)' : m.text}</td>
                              <Show when={v().result.groupCount > 0}>
                                <td class="px-3 py-2 font-mono text-fg">
                                  <For each={m.groups}>
                                    {(g, j) => (
                                      <div class="break-all">
                                        <span class="text-muted">{j() + 1}: </span>
                                        {g === undefined ? <span class="text-muted">(no match)</span> : g}
                                      </div>
                                    )}
                                  </For>
                                  <For each={Object.entries(m.named ?? {})}>
                                    {([name, g]) => (
                                      <div class="break-all">
                                        <span class="text-muted">&lt;{name}&gt;: </span>
                                        {g === undefined ? <span class="text-muted">(no match)</span> : g}
                                      </div>
                                    )}
                                  </For>
                                </td>
                              </Show>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                    <Show when={v().result.matches.length > 200}>
                      <p class="m-0 border-t border-border px-3 py-2 text-xs text-muted">
                        The table shows the first 200 matches. The highlight above shows the first {count(v().result.matches.length)}.
                      </p>
                    </Show>
                  </div>
                </Show>
              </div>
            )}
          </Show>

          <p class="text-xs text-muted">
            Patterns run in your browser's own JavaScript regex engine, with the same rules as Node.js. A
            run that takes more than {TIME_LIMIT_MS / 1000} second is stopped. Nothing you type is sent anywhere.
          </p>
        </div>
      </Show>
      <ToolContent route="regex-tester" copy={copy} />
    </main>
  );
}
