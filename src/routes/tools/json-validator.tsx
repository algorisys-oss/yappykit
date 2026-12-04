import { createMemo, createSignal, For, Match, Show, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/json-validator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { validateJson, type JsonSummary } from '@core/json/validate';
import copy from '../../catalogue/json-validator/copy';

const LISTED = 5;

function shape(s: JsonSummary): string {
  const n = (k: number, one: string, many: string) => `${k.toLocaleString('en')} ${k === 1 ? one : many}`;
  if (s.root === 'object') return `an object with ${n(s.size, 'key', 'keys')}`;
  if (s.root === 'array') return `an array of ${n(s.size, 'item', 'items')}`;
  return `a single ${s.root}`;
}

const more = (total: number) => (total > LISTED ? `And ${(total - LISTED).toLocaleString('en')} more.` : '');

/**
 * JSON Validator (English only; see src/catalogue). Not a TransformTool: the
 * answer is a verdict on the text, so there is nothing to copy. It checks as
 * you type, under the shared JSON input cap.
 */
export default function Tool() {
  useSeo('json-validator', copy);
  const [input, setInput] = createSignal('');
  const check = createMemo(() => (input().trim() === '' ? null : validateJson(input())));
  const failed = () => {
    const c = check();
    return c && !c.ok ? c : null;
  };
  const passed = () => {
    const c = check();
    return c && c.ok ? c.summary : null;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-validator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for="json-validator-input">
            Your JSON
          </label>
          <textarea
            id="json-validator-input"
            value={input()}
            placeholder={'{\n  "id": 7,\n  "tags": ["a", "b"],\n}'}
            onInput={(e) => setInput(e.currentTarget.value)}
            spellcheck={false}
            aria-invalid={failed() ? 'true' : undefined}
            aria-describedby="json-validator-result"
            class={`box-border h-64 w-full rounded border bg-surface p-3 font-mono text-sm text-fg ${failed() ? 'border-danger' : 'border-border'}`}
          />
        </div>
        <div id="json-validator-result" role="status" aria-live="polite">
          <Switch>
            <Match when={failed()}>
              {(f) => (
                <div class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">
                  <p class="font-medium">Not valid JSON.</p>
                  <p class="mt-1">{f().error.message}</p>
                  <Show when={f().excerpt.trim()}>
                    <pre class="mt-2 overflow-x-auto rounded border border-border bg-surface p-2 font-mono text-xs">
                      {`${f().excerpt}\n${' '.repeat(f().caret)}^`}
                    </pre>
                  </Show>
                </div>
              )}
            </Match>
            <Match when={passed()}>
              {(s) => (
                <div class="space-y-3">
                  <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg">
                    Valid JSON. It is {shape(s())}, with {s().values.toLocaleString('en')}{' '}
                    {s().values === 1 ? 'value' : 'values'} in all, nested {s().depth.toLocaleString('en')}{' '}
                    {s().depth === 1 ? 'level' : 'levels'} deep.
                  </p>
                  <Show when={s().duplicates.length > 0}>
                    <div class="rounded border border-border bg-surface p-3 text-sm text-fg">
                      <p class="font-medium">
                        {s().duplicates.length === 1 ? 'A key is' : 'Keys are'} written twice in the same object.
                      </p>
                      <p class="mt-1 text-muted">
                        The JSON standard allows it, but readers disagree on which copy wins. JavaScript and Python keep the last one.
                      </p>
                      <ul class="mt-2 list-disc pl-5 font-mono text-xs">
                        <For each={s().duplicates.slice(0, LISTED)}>{(p) => <li>{p}</li>}</For>
                      </ul>
                      <Show when={more(s().duplicates.length)}>
                        <p class="mt-1 text-xs text-muted">{more(s().duplicates.length)}</p>
                      </Show>
                    </div>
                  </Show>
                  <Show when={s().inexact.length > 0}>
                    <div class="rounded border border-border bg-surface p-3 text-sm text-fg">
                      <p class="font-medium">
                        {s().inexact.length === 1 ? 'A number' : 'Some numbers'} will change when JavaScript reads{' '}
                        {s().inexact.length === 1 ? 'it' : 'them'}.
                      </p>
                      <p class="mt-1 text-muted">
                        A browser or Node.js service reads these as a nearby value. If they are IDs, send them as strings.
                      </p>
                      <ul class="mt-2 list-disc pl-5 font-mono text-xs">
                        <For each={s().inexact.slice(0, LISTED)}>
                          {(n) => (
                            <li>
                              {n.path}: {n.raw}
                            </li>
                          )}
                        </For>
                      </ul>
                      <Show when={more(s().inexact.length)}>
                        <p class="mt-1 text-xs text-muted">{more(s().inexact.length)}</p>
                      </Show>
                    </div>
                  </Show>
                </div>
              )}
            </Match>
          </Switch>
        </div>
      </div>
      <ToolContent route="json-validator" copy={copy} />
    </main>
  );
}
