import { createMemo, createSignal, For, Show } from 'solid-js';
import { searchReference, type RefEntry } from '@core/reference/search';

/**
 * The shared body of the reference pages (HTTP status codes, headers, MIME
 * types, git commands, regex patterns, the ASCII table): a search box over a
 * bundled table, filtered as you type, each entry with a Copy button.
 *
 * The tables ship with the page, so a search never leaves the browser. Entries
 * with a `group` are listed under its heading, in the order the table gives.
 */

const UI = {
  copy: 'Copy',
  copied: 'Copied',
  count: '{shown} of {total}',
  none: 'Nothing matches "{q}". Try fewer or shorter words.',
};

const fill = (s: string, p: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? ''));

export default function ReferenceTool(props: {
  /** Prefix for element ids, e.g. "http-status". */
  id: string;
  entries: readonly RefEntry[];
  searchLabel: string;
  placeholder?: string;
  /** Start with this in the box, e.g. a value from the URL. */
  initialQuery?: string;
  /** Small cards in a grid, for many short entries such as the ASCII table. */
  dense?: boolean;
}) {
  const [query, setQuery] = createSignal(props.initialQuery ?? '');
  const [copied, setCopied] = createSignal<string | null>(null);

  const shown = createMemo(() => searchReference(props.entries, query()));

  /** Consecutive entries that share a group, kept in the table's own order. */
  const groups = createMemo(() => {
    const out: { title: string | undefined; entries: RefEntry[] }[] = [];
    for (const e of shown()) {
      const last = out[out.length - 1];
      if (last && last.title === e.group) last.entries.push(e);
      else out.push({ title: e.group, entries: [e] });
    }
    return out;
  });

  async function copy(e: RefEntry) {
    await navigator.clipboard.writeText(e.copy ?? e.code);
    setCopied(e.id);
    setTimeout(() => setCopied((k) => (k === e.id ? null : k)), 1500);
  }

  const searchId = () => `${props.id}-search`;

  return (
    <div class="mt-8 space-y-6">
      <div>
        <label class="mb-1 block text-sm font-medium" for={searchId()}>
          {props.searchLabel}
        </label>
        <input
          id={searchId()}
          type="search"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
          placeholder={props.placeholder}
          spellcheck={false}
          autocomplete="off"
          class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
        />
        <p class="mt-1 text-xs text-muted" aria-live="polite">
          {fill(UI.count, { shown: shown().length, total: props.entries.length })}
        </p>
      </div>

      <Show when={shown().length === 0}>
        <p class="text-sm text-muted">{fill(UI.none, { q: query().trim() })}</p>
      </Show>

      <For each={groups()}>
        {(group) => (
          <section>
            <Show when={group.title}>
              <h2 class="mb-2 text-base font-bold">{group.title}</h2>
            </Show>
            <ul class={props.dense ? 'grid grid-cols-2 gap-2 sm:grid-cols-4' : 'space-y-2'}>
              <For each={group.entries}>
                {(e) => (
                  <li class="rounded border border-border bg-bg p-3">
                    <div class="flex items-start justify-between gap-3">
                      <div class="min-w-0">
                        <p class="m-0 whitespace-pre-wrap break-all font-mono text-base font-bold text-fg">{e.code}</p>
                        <p class="m-0 text-sm font-medium text-fg">{e.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copy(e)}
                        aria-label={`${UI.copy} ${e.code.includes('\n') ? e.title : e.code}`}
                        class="inline-flex min-h-11 shrink-0 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent"
                      >
                        {copied() === e.id ? UI.copied : UI.copy}
                      </button>
                    </div>
                    <Show when={e.text}>
                      <p class="mb-0 mt-2 text-sm leading-relaxed text-fg">{e.text}</p>
                    </Show>
                    <Show when={e.details?.length}>
                      <dl class="mb-0 mt-2 space-y-1 text-sm">
                        <For each={e.details}>
                          {(d) => (
                            <div class="flex flex-wrap gap-x-2">
                              <dt class="text-muted">{d.label}</dt>
                              <dd class={`m-0 min-w-0 break-all text-fg ${d.mono ? 'font-mono' : ''}`}>{d.value}</dd>
                            </div>
                          )}
                        </For>
                      </dl>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
    </div>
  );
}
