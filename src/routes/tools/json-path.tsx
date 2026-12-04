import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/json-path';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson, type JsonValue } from '@core/json/parse';
import { queryJsonPath, type JsonPathMatch } from '@core/json/jsonpath';
import { formatPath } from '@core/json/path';
import { printJson } from '@core/json/print';
import copy from '../../catalogue/json-path/copy';

/** Rows past this make the page slow to scroll; the copied results still have them all. */
const MAX_ROWS = 500;
/** A matched value longer than this is cut in the list; copying gives it whole. */
const MAX_VALUE_CHARS = 200;

const EXAMPLE = `{
  "store": {
    "book": [
      { "title": "Sayings of the Century", "author": "Nigel Rees", "price": 8.95 },
      { "title": "Sword of Honour", "author": "Evelyn Waugh", "price": 12.99 },
      { "title": "Moby Dick", "author": "Herman Melville", "isbn": "0-553-21311-3", "price": 8.99 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}`;

const box = 'box-border h-56 w-full rounded border bg-surface p-3 font-mono text-sm text-fg';
const inputClass = 'min-h-11 box-border w-full rounded border bg-bg px-3 font-mono text-sm text-fg';
const alertClass = 'mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg';

type Parsed = { ok: true; value: JsonValue } | { ok: false; error: string };
type Queried = { ok: true; matches: JsonPathMatch[] } | { ok: false; error: string } | null;

const errorText = (err: unknown) => (err instanceof Error && err.message ? err.message : 'Something went wrong with this input.');

function short(v: JsonValue): string {
  const s = printJson(v, '');
  return s.length > MAX_VALUE_CHARS ? `${s.slice(0, MAX_VALUE_CHARS)}…` : s;
}

/** JSONPath Tester (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-path', copy);
  const [text, setText] = createSignal('');
  const [expression, setExpression] = createSignal('$..book[?(@.price < 10)].title');
  const [copied, setCopied] = createSignal('');

  // Parsed once per edit of the JSON, so typing a query does not parse the document again.
  const parsed = createMemo((): Parsed | null => {
    if (text().trim() === '') return null;
    try {
      return { ok: true, value: parseJson(text()) };
    } catch (err) {
      return { ok: false, error: errorText(err) };
    }
  });

  const queried = createMemo((): Queried => {
    const p = parsed();
    if (!p?.ok || expression().trim() === '') return null;
    try {
      return { ok: true, matches: queryJsonPath(p.value, expression()) };
    } catch (err) {
      return { ok: false, error: errorText(err) };
    }
  });

  const matches = () => {
    const q = queried();
    return q?.ok ? q.matches : [];
  };

  async function copyOut(what: 'values' | 'paths') {
    const ms = matches();
    const out = what === 'values' ? printJson(ms.map((m) => m.value)) : ms.map((m) => formatPath(m.path)).join('\n');
    await navigator.clipboard.writeText(out);
    setCopied(what);
    setTimeout(() => setCopied(''), 1500);
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-path" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for="json-path-expression">
            JSONPath expression
          </label>
          <input
            id="json-path-expression"
            type="text"
            value={expression()}
            onInput={(e) => setExpression(e.currentTarget.value)}
            spellcheck={false}
            autocomplete="off"
            aria-invalid={queried()?.ok === false ? 'true' : undefined}
            aria-describedby="json-path-expression-hint"
            class={`${inputClass} ${queried()?.ok === false ? 'border-danger' : 'border-border'}`}
          />
          <p id="json-path-expression-hint" class="mt-1 text-xs text-muted">
            Starts with $. Use .name or ['name'], [0] or [-1], [1:3], *, .. for any depth, and ?(@.price &lt; 10) to filter.
          </p>
          <Show when={queried()?.ok === false && queried()}>
            {(q) => (
              <p class={alertClass} role="alert">
                {(q() as { error: string }).error}
              </p>
            )}
          </Show>
        </div>

        <div>
          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label class="block text-sm font-medium" for="json-path-input">
              Your JSON
            </label>
            <button type="button" class="cursor-pointer text-sm text-accent underline" onClick={() => setText(EXAMPLE)}>
              Try an example
            </button>
          </div>
          <textarea
            id="json-path-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-invalid={parsed()?.ok === false ? 'true' : undefined}
            class={`${box} ${parsed()?.ok === false ? 'border-danger' : 'border-border'}`}
          />
          <Show when={parsed()?.ok === false && parsed()}>
            {(p) => (
              <p class={alertClass} role="alert">
                {(p() as { error: string }).error}
              </p>
            )}
          </Show>
        </div>

        <Show when={queried()?.ok}>
          <section aria-live="polite">
            <h2 class="mb-2 text-base font-bold">
              {matches().length === 0 ? 'No matches' : `${matches().length.toLocaleString('en')} ${matches().length === 1 ? 'match' : 'matches'}`}
            </h2>
            <Show when={matches().length > 0}>
              <div class="max-h-[32rem] overflow-auto rounded border border-border bg-bg">
                <table class="w-full border-collapse text-sm">
                  <thead>
                    <tr class="border-b border-border text-left text-xs text-muted">
                      <th class="px-3 py-2 font-medium">Path</th>
                      <th class="px-3 py-2 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={matches().slice(0, MAX_ROWS)}>
                      {(m) => (
                        <tr class="border-b border-border align-top last:border-0">
                          <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-muted">{formatPath(m.path)}</td>
                          <td class="break-all px-3 py-2 font-mono text-xs text-fg">{short(m.value)}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
              <Show when={matches().length > MAX_ROWS}>
                <p class="mt-1 text-xs text-muted">
                  Showing the first {MAX_ROWS.toLocaleString('en')} of {matches().length.toLocaleString('en')}. Copying gives them all.
                </p>
              </Show>
              <div class="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => void copyOut('values')}>{copied() === 'values' ? 'Copied' : 'Copy values as JSON'}</Button>
                <button
                  type="button"
                  onClick={() => void copyOut('paths')}
                  class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent"
                >
                  {copied() === 'paths' ? 'Copied' : 'Copy paths'}
                </button>
              </div>
            </Show>
          </section>
        </Show>
      </div>

      <ToolContent route="json-path" copy={copy} />
    </main>
  );
}
