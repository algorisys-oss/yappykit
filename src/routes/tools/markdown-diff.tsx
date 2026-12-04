import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/markdown-diff';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import { diffStats, unifiedDiff, type DiffLine } from '@core/text/diff';
import type { DiffMode } from '@core/markdown/jobs';
import copy from '../../catalogue/markdown-diff/copy';

/** Rows past this make the page slow to scroll; the unified diff copy still has them all. */
const MAX_ROWS = 5000;

const plural = (v: number, one: string, many: string) => `${v.toLocaleString('en')} ${v === 1 ? one : many}`;

const rowTone = { same: '', del: 'bg-danger-soft', add: 'bg-success-soft' } as const;
const wordTone = { del: 'rounded-sm bg-danger text-danger-fg', add: 'rounded-sm bg-success text-success-fg' } as const;
const sign = { same: ' ', del: '−', add: '+' } as const;

/** One row of the diff, as the Diff Checker draws it. */
function LineRow(props: { line: DiffLine }) {
  const l = () => props.line;
  return (
    <tr class={`align-top ${rowTone[l().type]}`}>
      <td class="select-none px-2 text-right text-xs text-muted">{l().oldLine ?? ''}</td>
      <td class="select-none px-2 text-right text-xs text-muted">{l().newLine ?? ''}</td>
      <td class="select-none px-1 text-fg" aria-label={l().type === 'same' ? undefined : l().type === 'del' ? 'removed' : 'added'}>
        {sign[l().type]}
      </td>
      <td class="w-full whitespace-pre-wrap break-all pe-2 text-fg">
        <Show when={l().parts} fallback={l().text || ' '}>
          {(parts) => (
            <For each={parts()}>
              {(p) => (p.changed && l().type !== 'same' ? <span class={wordTone[l().type as 'del' | 'add']}>{p.text}</span> : p.text)}
            </For>
          )}
        </Show>
      </td>
    </tr>
  );
}

/** Markdown Diff: two versions of a document, by wording or by source (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-diff', copy);
  const supported = evaluate(capabilitiesFor('markdown-diff'), detectCapabilities()).supported;
  const [before, setBefore] = createSignal('');
  const [after, setAfter] = createSignal('');
  const [mode, setMode] = createSignal<DiffMode>('wording');
  const [copied, setCopied] = createSignal(false);
  const empty = () => before() === '' && after() === '';
  const { result } = useMarkdownJob(() =>
    empty() ? null : { op: 'diff' as const, a: before(), b: after(), mode: mode(), ignoreCase: false },
  );

  const lines = createMemo(() => {
    const r = result();
    return r?.ok && !empty() ? r.value : [];
  });
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };
  const summary = createMemo(() => {
    const s = diffStats(lines());
    if (s.added === 0 && s.removed === 0) return mode() === 'wording' ? 'No differences in wording.' : 'No differences.';
    const unit = mode() === 'wording' ? ['block', 'blocks'] : ['line', 'lines'];
    return `${plural(s.removed, unit[0]!, unit[1]!)} removed, ${plural(s.added, unit[0]!, unit[1]!)} added, ${plural(s.same, unit[0]!, unit[1]!)} unchanged.`;
  });

  async function copyDiff() {
    await navigator.clipboard.writeText(unifiedDiff(lines()));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const box = 'box-border h-56 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-diff" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <Show
        when={supported}
        fallback={
          <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {NO_WORKERS}
          </p>
        }
      >
        <div class="mt-8 space-y-5">
          <div>
            <SegmentedControl
              aria-label="Compare"
              options={[
                { value: 'wording', label: 'What it says' },
                { value: 'source', label: 'Every character' },
              ]}
              value={mode()}
              onChange={(m) => {
                setMode(m);
                setCopied(false);
              }}
            />
            <p class="mt-2 text-xs text-muted">
              {mode() === 'wording'
                ? 'Ignores formatting and line wrapping: **bold** and __bold__ match, and so does a paragraph wrapped at a different width.'
                : 'Compares the Markdown source line by line, so a changed bullet marker or re-wrapped paragraph shows up too.'}
            </p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-medium" for="md-diff-before">
                Original
              </label>
              <textarea
                id="md-diff-before"
                value={before()}
                onInput={(e) => {
                  setBefore(e.currentTarget.value);
                  setCopied(false);
                }}
                spellcheck={false}
                class={box}
              />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium" for="md-diff-after">
                Changed
              </label>
              <textarea
                id="md-diff-after"
                value={after()}
                onInput={(e) => {
                  setAfter(e.currentTarget.value);
                  setCopied(false);
                }}
                spellcheck={false}
                class={box}
              />
            </div>
          </div>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={!empty() && !error() && result()}>
            <section aria-live="polite">
              <h2 class="mb-2 text-base font-bold">Differences</h2>
              <p class="mb-3 text-sm text-fg">{summary()}</p>
              <div class="max-h-[32rem] overflow-auto rounded border border-border bg-bg">
                <table class="w-full border-collapse font-mono text-sm">
                  <tbody>
                    <For each={lines().slice(0, MAX_ROWS)}>{(l) => <LineRow line={l} />}</For>
                  </tbody>
                </table>
              </div>
              <Show when={lines().length > MAX_ROWS}>
                <p class="mt-1 text-xs text-muted">
                  Showing the first {MAX_ROWS.toLocaleString('en')} rows of {lines().length.toLocaleString('en')}. The copied diff has them all.
                </p>
              </Show>
              <div class="mt-3 flex flex-wrap items-center gap-3">
                <Button onClick={() => void copyDiff()}>{copied() ? 'Copied' : 'Copy as unified diff'}</Button>
                <span class="text-xs text-muted">
                  {mode() === 'wording' ? 'One line per paragraph, heading or list item.' : 'Each line marked with a space, - or +.'}
                </span>
              </div>
            </section>
          </Show>
        </div>
      </Show>

      <ToolContent route="markdown-diff" copy={copy} />
    </main>
  );
}
