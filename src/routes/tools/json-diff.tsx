import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/json-diff';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson, type JsonValue } from '@core/json/parse';
import { diffJson, diffReport, type JsonChange } from '@core/json/diff';
import { formatPath } from '@core/json/path';
import { printJson } from '@core/json/print';
import copy from '../../catalogue/json-diff/copy';

/** Rows past this make the page slow to scroll; the copied report still has them all. */
const MAX_ROWS = 2000;
const MAX_VALUE_CHARS = 160;

const box = 'box-border h-56 w-full rounded border bg-surface p-3 font-mono text-sm text-fg';
const alertClass = 'mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg';

const LABEL = { added: 'Added', removed: 'Removed', changed: 'Changed' } as const;
const TONE = { added: 'bg-success-soft', removed: 'bg-danger-soft', changed: '' } as const;
const SIGN = { added: '+', removed: '−', changed: '~' } as const;

type Side = { ok: true; value: JsonValue } | { ok: false; error: string } | null;

function read(text: string): Side {
  if (text.trim() === '') return null;
  try {
    return { ok: true, value: parseJson(text) };
  } catch (err) {
    return { ok: false, error: err instanceof Error && err.message ? err.message : 'This is not valid JSON.' };
  }
}

function short(v: JsonValue): string {
  const s = printJson(v, '');
  return s.length > MAX_VALUE_CHARS ? `${s.slice(0, MAX_VALUE_CHARS)}…` : s;
}

function valueOf(c: JsonChange): string {
  if (c.kind === 'changed') return `${short(c.before!)} → ${short(c.after!)}`;
  return short(c.kind === 'added' ? c.after! : c.before!);
}

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

/** JSON Diff (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-diff', copy);
  const [before, setBefore] = createSignal('');
  const [after, setAfter] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  const a = createMemo(() => read(before()));
  const b = createMemo(() => read(after()));
  const changes = createMemo((): JsonChange[] | null => {
    const x = a();
    const y = b();
    return x?.ok && y?.ok ? diffJson(x.value, y.value) : null;
  });

  const summary = () => {
    const cs = changes() ?? [];
    if (cs.length === 0) return 'No differences. The two documents hold the same data.';
    const n = (k: JsonChange['kind']) => cs.filter((c) => c.kind === k).length;
    return `${plural(n('added'), 'value', 'values')} added, ${plural(n('removed'), 'value', 'values')} removed, ${plural(n('changed'), 'value', 'values')} changed.`;
  };

  async function copyReport() {
    await navigator.clipboard.writeText(diffReport(changes() ?? []));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const side = (id: string, label: string, value: () => string, set: (s: string) => void, state: () => Side) => (
    <div>
      <label class="mb-2 block text-sm font-medium" for={id}>
        {label}
      </label>
      <textarea
        id={id}
        value={value()}
        onInput={(e) => {
          set(e.currentTarget.value);
          setCopied(false);
        }}
        spellcheck={false}
        aria-invalid={state()?.ok === false ? 'true' : undefined}
        class={`${box} ${state()?.ok === false ? 'border-danger' : 'border-border'}`}
      />
      <Show when={state()?.ok === false && state()}>
        {(s) => (
          <p class={alertClass} role="alert">
            {(s() as { error: string }).error}
          </p>
        )}
      </Show>
    </div>
  );

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-diff" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <div class="grid gap-4 sm:grid-cols-2">
          {side('json-diff-before', 'Original JSON', before, setBefore, a)}
          {side('json-diff-after', 'Changed JSON', after, setAfter, b)}
        </div>
        <p class="text-xs text-muted">
          Key order and spacing are ignored, and 1.0 equals 1. Array items are compared by position, so an item inserted at the top shows every later item as changed.
        </p>

        <Show when={changes()}>
          {(cs) => (
            <section aria-live="polite">
              <h2 class="mb-2 text-base font-bold">Differences</h2>
              <p class="mb-3 text-sm text-fg">{summary()}</p>
              <Show when={cs().length > 0}>
                <div class="max-h-[32rem] overflow-auto rounded border border-border bg-bg">
                  <table class="w-full border-collapse text-sm">
                    <thead>
                      <tr class="border-b border-border text-left text-xs text-muted">
                        <th class="px-3 py-2 font-medium">
                          <span class="sr-only">Change</span>
                        </th>
                        <th class="px-3 py-2 font-medium">Path</th>
                        <th class="px-3 py-2 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={cs().slice(0, MAX_ROWS)}>
                        {(c) => (
                          <tr class={`border-b border-border align-top last:border-0 ${TONE[c.kind]}`}>
                            <td class="px-3 py-2 font-mono text-fg" title={LABEL[c.kind]}>
                              <span aria-hidden="true">{SIGN[c.kind]}</span>
                              <span class="sr-only">{LABEL[c.kind]}</span>
                            </td>
                            <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-fg">{formatPath(c.path)}</td>
                            <td class="break-all px-3 py-2 font-mono text-xs text-fg">{valueOf(c)}</td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
                <Show when={cs().length > MAX_ROWS}>
                  <p class="mt-1 text-xs text-muted">
                    Showing the first {MAX_ROWS.toLocaleString('en')} of {cs().length.toLocaleString('en')}. The copied report has them all.
                  </p>
                </Show>
                <div class="mt-3 flex flex-wrap items-center gap-3">
                  <Button onClick={() => void copyReport()}>{copied() ? 'Copied' : 'Copy the report'}</Button>
                  <span class="text-xs text-muted">One line per change, marked +, - or ~.</span>
                </div>
              </Show>
            </section>
          )}
        </Show>
      </div>

      <ToolContent route="json-diff" copy={copy} />
    </main>
  );
}
