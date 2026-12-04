import { For, Show } from 'solid-js';
import { METHODS, type Header, type RequestModel } from '@core/request/model';

/**
 * The request form shared by the code generator and the HTTP client: method,
 * URL, headers, Basic credentials and body. Controlled: it holds no state of its
 * own, so both pages keep one RequestModel and nothing else.
 *
 * Plain inputs, no zen: the shapes here (a header row, a method picker) are
 * simple enough that the library would add weight without adding behaviour.
 */
const input = 'min-h-11 box-border w-full rounded border border-border bg-surface px-3 text-sm text-fg';
const ghost =
  'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

export default function RequestForm(props: { id: string; value: RequestModel; onChange: (r: RequestModel) => void }) {
  const set = (patch: Partial<RequestModel>) => props.onChange({ ...props.value, ...patch });
  const setHeader = (i: number, patch: Partial<Header>) =>
    set({ headers: props.value.headers.map((h, j) => (j === i ? { ...h, ...patch } : h)) });
  const noBody = () => props.value.method === 'GET' || props.value.method === 'HEAD';
  const id = (s: string) => `${props.id}-${s}`;

  return (
    <fieldset class="space-y-5 border-0 p-0">
      <legend class="sr-only">Request</legend>
      <div class="flex flex-wrap gap-3 sm:flex-nowrap">
        <div class="w-full sm:w-36">
          <label class="mb-2 block text-sm font-medium" for={id('method')}>
            Method
          </label>
          <select
            id={id('method')}
            class={input}
            value={props.value.method}
            onChange={(e) => set({ method: e.currentTarget.value })}
          >
            <For each={METHODS}>{(m) => <option value={m}>{m}</option>}</For>
          </select>
        </div>
        <div class="w-full">
          <label class="mb-2 block text-sm font-medium" for={id('url')}>
            URL
          </label>
          <input
            id={id('url')}
            type="url"
            inputmode="url"
            spellcheck={false}
            autocomplete="off"
            placeholder="https://api.example.com/items"
            class={`${input} font-mono`}
            value={props.value.url}
            onInput={(e) => set({ url: e.currentTarget.value })}
          />
        </div>
      </div>

      <div>
        <p class="mb-2 text-sm font-medium" id={id('headers-label')}>
          Headers
        </p>
        <div class="space-y-2" role="group" aria-labelledby={id('headers-label')}>
          <For each={props.value.headers}>
            {(h, i) => (
              <div class="flex gap-2">
                <input
                  aria-label={`Header ${i() + 1} name`}
                  placeholder="Name"
                  spellcheck={false}
                  class={`${input} w-2/5 font-mono`}
                  value={h.name}
                  onInput={(e) => setHeader(i(), { name: e.currentTarget.value })}
                />
                <input
                  aria-label={`Header ${i() + 1} value`}
                  placeholder="Value"
                  spellcheck={false}
                  class={`${input} font-mono`}
                  value={h.value}
                  onInput={(e) => setHeader(i(), { value: e.currentTarget.value })}
                />
                <button
                  type="button"
                  class={ghost}
                  aria-label={`Remove header ${i() + 1}`}
                  onClick={() => set({ headers: props.value.headers.filter((_, j) => j !== i()) })}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            )}
          </For>
          <button type="button" class={ghost} onClick={() => set({ headers: [...props.value.headers, { name: '', value: '' }] })}>
            Add header
          </button>
        </div>
      </div>

      <div>
        <label class="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            class="h-4 w-4"
            checked={props.value.auth !== null}
            onChange={(e) => set({ auth: e.currentTarget.checked ? { user: '', password: '' } : null })}
          />
          Basic authentication (user name and password)
        </label>
        <Show when={props.value.auth}>
          {(auth) => (
            <div class="mt-3 flex flex-wrap gap-2 sm:flex-nowrap">
              <input
                aria-label="User name"
                placeholder="User name"
                autocomplete="off"
                spellcheck={false}
                class={input}
                value={auth().user}
                onInput={(e) => set({ auth: { ...auth(), user: e.currentTarget.value } })}
              />
              <input
                aria-label="Password"
                placeholder="Password"
                type="password"
                autocomplete="off"
                class={input}
                value={auth().password}
                onInput={(e) => set({ auth: { ...auth(), password: e.currentTarget.value } })}
              />
            </div>
          )}
        </Show>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium" for={id('body')}>
          Body
        </label>
        <textarea
          id={id('body')}
          spellcheck={false}
          placeholder={noBody() ? `${props.value.method} requests usually have no body` : '{"name": "Ann"}'}
          class="box-border h-32 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
          value={props.value.body}
          onInput={(e) => set({ body: e.currentTarget.value })}
        />
      </div>
    </fieldset>
  );
}
