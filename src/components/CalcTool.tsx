import { createMemo, createSignal, For, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';

/**
 * The shared body of the calculators (subnets, number bases, timestamps, chmod
 * and the rest): a small form, and below it every answer, each with its own
 * Copy button, recomputed as you type.
 *
 * Imports zen, so only tool routes may import it.
 *
 * `compute` is the tool's pure function, read inside a memo, so any signal it
 * reads makes the results live. It throws an Error whose message is written for
 * the person who typed the input; the shell shows that message in place of the
 * results rather than leaving stale answers next to input that no longer
 * produces them.
 */

export interface CalcRow {
  label: string;
  value: string;
  /** A short note under the value, e.g. "usable hosts exclude the network and broadcast". */
  hint?: string;
}

export interface CalcSection {
  title?: string;
  rows: CalcRow[];
  /** A sentence shown under the section, for a caveat that belongs to all its rows. */
  note?: string;
}

const UI = {
  copy: 'Copy',
  copied: 'Copied',
  copyAll: 'Copy all results',
  copiedAll: 'Copied all',
  failed: 'Something went wrong with this input.',
};

export default function CalcTool(props: {
  /** Prefix for element ids, e.g. "subnet". */
  id: string;
  /** The form. */
  children: JSX.Element;
  /** The results, or null when there is nothing to show yet. */
  compute: () => CalcSection[] | null;
  /** What to say while compute returns null. */
  empty?: string;
}) {
  const [copied, setCopied] = createSignal<string | null>(null);

  const outcome = createMemo((): { sections: CalcSection[] | null; error: string } => {
    try {
      return { sections: props.compute(), error: '' };
    } catch (err) {
      return { sections: null, error: err instanceof Error && err.message ? err.message : UI.failed };
    }
  });

  const allText = () =>
    (outcome().sections ?? [])
      .map((s) => [s.title, ...s.rows.map((r) => `${r.label}: ${r.value}`)].filter(Boolean).join('\n'))
      .join('\n\n');

  async function copy(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((k) => (k === key ? null : k)), 1500);
  }

  return (
    <div class="mt-8 space-y-6">
      <div class="space-y-4 rounded border border-border bg-surface p-4">{props.children}</div>

      <Show when={outcome().error}>
        <p id={`${props.id}-error`} class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {outcome().error}
        </p>
      </Show>

      <Show when={!outcome().error && !outcome().sections && props.empty}>
        <p class="text-sm text-muted">{props.empty}</p>
      </Show>

      <Show when={outcome().sections}>
        {(sections) => (
          <div class="space-y-6" id={`${props.id}-results`}>
            <For each={sections()}>
              {(section, si) => (
                <section>
                  <Show when={section.title}>
                    <h2 class="mb-2 text-base font-bold">{section.title}</h2>
                  </Show>
                  <dl class="divide-y divide-border rounded border border-border">
                    <For each={section.rows}>
                      {(row, ri) => {
                        const key = `${si()}:${ri()}`;
                        return (
                          <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-2 sm:grid-cols-[12rem_minmax(0,1fr)_auto]">
                            <dt class="text-sm text-muted sm:col-start-1">{row.label}</dt>
                            <dd class="col-start-1 row-start-2 m-0 min-w-0 whitespace-pre-wrap break-all font-mono text-sm text-fg sm:col-start-2 sm:row-start-1">
                              {row.value}
                              <Show when={row.hint}>
                                <span class="mt-0.5 block font-sans text-xs text-muted">{row.hint}</span>
                              </Show>
                            </dd>
                            <button
                              type="button"
                              onClick={() => void copy(key, row.value)}
                              aria-label={`${UI.copy} ${row.label}`}
                              class="col-start-2 row-span-2 row-start-1 inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent sm:col-start-3 sm:row-span-1"
                            >
                              {copied() === key ? UI.copied : UI.copy}
                            </button>
                          </div>
                        );
                      }}
                    </For>
                  </dl>
                  <Show when={section.note}>
                    <p class="mt-2 text-xs text-muted">{section.note}</p>
                  </Show>
                </section>
              )}
            </For>
            <Button onClick={() => void copy('all', allText())}>{copied() === 'all' ? UI.copiedAll : UI.copyAll}</Button>
          </div>
        )}
      </Show>
    </div>
  );
}

/** A labelled text input, the control most calculator forms are built from. */
export function CalcField(props: {
  id: string;
  label: string;
  value: string;
  onInput: (value: string) => void;
  hint?: string;
  placeholder?: string;
  mono?: boolean;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'url';
}) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="text"
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        placeholder={props.placeholder}
        inputmode={props.inputMode}
        spellcheck={false}
        autocomplete="off"
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        class={`min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg ${props.mono === false ? '' : 'font-mono'}`}
      />
      <Show when={props.hint}>
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
