import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { DiffCheckerPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { diffLines, diffStats, unifiedDiff, type DiffLine } from '@core/text/diff';
import { diffWords, wordDiffStats } from '@core/text/word-diff';
import copy from '../../catalogue/diff-checker/copy';

type Mode = 'lines' | 'words';

const plural = (v: number, one: string, many: string) => `${v.toLocaleString('en')} ${v === 1 ? one : many}`;

const rowTone = { same: '', del: 'bg-danger-soft', add: 'bg-success-soft' } as const;
const wordTone = { del: 'rounded-sm bg-danger text-danger-fg', add: 'rounded-sm bg-success text-success-fg' } as const;
const sign = { same: ' ', del: '−', add: '+' } as const;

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

/** Diff Checker: two texts, line by line or word by word (English only; see src/catalogue). */
export default function Tool() {
  useSeo('diff-checker', copy);
  const [before, setBefore] = createSignal('');
  const [after, setAfter] = createSignal('');
  const [mode, setMode] = createSignal<Mode>('lines');
  const [ignoreSpace, setIgnoreSpace] = createSignal(false);
  const [ignoreCase, setIgnoreCase] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  const empty = () => before() === '' && after() === '';
  const lines = createMemo(() =>
    mode() === 'lines' ? diffLines(before(), after(), { ignoreWhitespace: ignoreSpace(), ignoreCase: ignoreCase() }) : [],
  );
  const words = createMemo(() => (mode() === 'words' ? diffWords(before(), after(), { ignoreCase: ignoreCase() }) : []));

  const summary = createMemo(() => {
    if (mode() === 'lines') {
      const s = diffStats(lines());
      if (s.added === 0 && s.removed === 0) return 'No differences.';
      return `${plural(s.removed, 'line', 'lines')} removed, ${plural(s.added, 'line', 'lines')} added, ${plural(s.same, 'line', 'lines')} unchanged.`;
    }
    const s = wordDiffStats(words());
    if (words().every((c) => c.type === 'same')) return 'No differences.';
    return `${plural(s.removed, 'word', 'words')} removed, ${plural(s.added, 'word', 'words')} added.`;
  });

  async function copyDiff() {
    await navigator.clipboard.writeText(unifiedDiff(lines()));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const box = 'box-border h-56 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="diff-checker" preview={DiffCheckerPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <SegmentedControl
            aria-label="Compare by"
            options={[
              { value: 'lines', label: 'Lines (code, data)' },
              { value: 'words', label: 'Words (prose)' },
            ]}
            value={mode()}
            onChange={(m) => {
              setMode(m);
              setCopied(false);
            }}
          />
          <Show when={mode() === 'lines'}>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={ignoreSpace()} onChange={setIgnoreSpace} />
              Ignore spacing
            </label>
          </Show>
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={ignoreCase()} onChange={setIgnoreCase} />
            Ignore case
          </label>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-2 block text-sm font-medium" for="diff-before">
              Original
            </label>
            <textarea
              id="diff-before"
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
            <label class="mb-2 block text-sm font-medium" for="diff-after">
              Changed
            </label>
            <textarea
              id="diff-after"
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

        <Show when={!empty()}>
          <section aria-live="polite">
            <h2 class="mb-2 text-base font-bold">Differences</h2>
            <p class="mb-3 text-sm text-fg">{summary()}</p>

            <Show when={mode() === 'lines'}>
              <div class="max-h-[32rem] overflow-auto rounded border border-border bg-bg">
                <table class="w-full border-collapse font-mono text-sm">
                  <tbody>
                    <For each={lines()}>{(l) => <LineRow line={l} />}</For>
                  </tbody>
                </table>
              </div>
              <div class="mt-3 flex flex-wrap items-center gap-3">
                <Button onClick={() => void copyDiff()}>{copied() ? 'Copied' : 'Copy as unified diff'}</Button>
                <span class="text-xs text-muted">Each line marked with a space, - or +, for a commit message or a ticket.</span>
              </div>
            </Show>

            <Show when={mode() === 'words'}>
              <p class="m-0 max-h-[32rem] overflow-auto whitespace-pre-wrap rounded border border-border bg-bg p-3 text-sm leading-relaxed text-fg">
                <For each={words()}>
                  {(c) =>
                    c.type === 'same' ? (
                      c.text
                    ) : c.type === 'del' ? (
                      <del class="rounded-sm bg-danger-soft text-fg">{c.text}</del>
                    ) : (
                      <ins class="rounded-sm bg-success-soft text-fg no-underline">{c.text}</ins>
                    )
                  }
                </For>
              </p>
              <p class="mt-1 text-xs text-muted">Struck-out text was removed; highlighted text was added.</p>
            </Show>
          </section>
        </Show>
      </div>

      <ToolContent route="diff-checker" copy={copy} />
    </main>
  );
}
