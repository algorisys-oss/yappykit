import { createMemo, createSignal, For, Show, type Accessor, type JSX } from 'solid-js';
import { MAX_COUNT_CHARS, capMessage } from '@core/text/count-cap';
import type { GoalStatus } from '@core/text/goal';

/**
 * The body of the counting pages (word, character, sentence, paragraph and
 * line counters, reading time, text analyzer): one large number, the text box,
 * then whatever that page explains about the text.
 *
 * Counting runs on the main thread as you type, so text past MAX_COUNT_CHARS
 * is not counted at all: the page says so instead of freezing or showing a
 * count of part of the text as if it were the whole.
 */

export const n = (v: number) => v.toLocaleString('en');
export const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
/** One decimal place, without a trailing ".0". */
export const dec = (v: number) => v.toLocaleString('en', { maximumFractionDigits: 1 });

/**
 * Remembers the answer for the last text, so the headline, its note and the
 * body can share one count per keystroke instead of each counting again.
 */
export function lastValue<T>(fn: (text: string) => T): (text: string) => T {
  let key: string | undefined;
  let value!: T;
  return (text) => {
    if (text !== key) {
      key = text;
      value = fn(text);
    }
    return value;
  };
}

// A text file this size in bytes holds at least this many characters, so it is refused unread.
const MAX_FILE_BYTES = MAX_COUNT_CHARS * 4;

export const secondaryButton =
  'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

export default function CountShell(props: {
  /** Prefix for element ids, e.g. "word-counter". */
  id: string;
  /** The text box's label. Defaults to "Text". */
  label?: string;
  /** The page's worked example, loaded by its button. */
  example: string;
  /** The one number the page is named for, from the counted text. */
  headline: (text: string) => { value: string; unit: string };
  /** A line under the number, such as progress toward a goal. */
  headlineNote?: (text: string) => JSX.Element;
  /** Controls that change what the number means, shown above the text box. */
  controls?: JSX.Element;
  /** Everything below the text box. Only rendered for text within the cap. */
  children: (text: Accessor<string>) => JSX.Element;
}) {
  const [text, setText] = createSignal('');
  const [fileError, setFileError] = createSignal('');
  let fileInput: HTMLInputElement | undefined;

  const tooLong = createMemo(() => capMessage(text().length));
  const counted = createMemo(() => (tooLong() ? '' : text()));
  const head = createMemo(() => props.headline(counted()));

  async function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`${file.name} is ${(file.size / 1_000_000).toFixed(1)} MB. This page counts up to ${n(MAX_COUNT_CHARS)} characters, which is at most ${(MAX_FILE_BYTES / 1_000_000).toFixed(0)} MB of text. Split the file and count it in parts.`);
      return;
    }
    setFileError('');
    setText(await file.text());
  }

  const inputId = `${props.id}-input`;

  return (
    <div class="mt-8 space-y-6">
      <section aria-labelledby={`${props.id}-headline`}>
        <p id={`${props.id}-headline`} class="m-0 leading-tight" aria-live="polite">
          <span class="text-5xl font-bold tabular-nums tracking-tight text-accent sm:text-6xl">{head().value}</span>{' '}
          <span class="text-lg text-muted">{head().unit}</span>
        </p>
        <Show when={props.headlineNote}>{(note) => <div class="mt-2 text-sm text-fg">{note()(counted())}</div>}</Show>
      </section>

      <Show when={props.controls}>
        <div class="flex flex-wrap items-start gap-x-6 gap-y-3">{props.controls}</div>
      </Show>

      <div>
        <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
          <label class="block text-sm font-medium" for={inputId}>
            {props.label ?? 'Text'}
          </label>
          <div class="flex flex-wrap gap-2">
            <button type="button" class={secondaryButton} onClick={() => setText(props.example)}>
              Try the example
            </button>
            <button type="button" class={secondaryButton} onClick={() => fileInput?.click()}>
              Open a text file
            </button>
            <button
              type="button"
              class={secondaryButton}
              disabled={text() === ''}
              onClick={() => {
                setText('');
                setFileError('');
              }}
            >
              Clear
            </button>
          </div>
        </div>
        <textarea
          id={inputId}
          value={text()}
          onInput={(e) => setText(e.currentTarget.value)}
          aria-invalid={tooLong() ? 'true' : undefined}
          aria-describedby={tooLong() || fileError() ? `${props.id}-error` : undefined}
          class={`box-border h-56 w-full rounded border bg-surface p-3 font-sans text-base text-fg ${tooLong() ? 'border-danger' : 'border-border'}`}
        />
        <input
          ref={fileInput}
          type="file"
          accept="text/*,.txt,.md,.csv,.tsv,.json,.log,.srt,.vtt,.html,.xml"
          class="hidden"
          aria-label="Open a text file"
          onChange={(e) => void onPick(e)}
        />
        <Show when={tooLong() || fileError()}>
          <p id={`${props.id}-error`} class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {tooLong() || fileError()}
          </p>
        </Show>
        <p class="mt-1 text-xs text-muted">Counted in this browser as you type. Nothing is uploaded.</p>
      </div>

      {props.children(counted)}
    </div>
  );
}

/** The secondary figures: each one reads as a phrase, "2 sentences". */
export function Stats(props: { items: { value: string; label: string }[]; label: string }) {
  return (
    <ul aria-label={props.label} class="m-0 flex list-none flex-wrap gap-2 p-0">
      <For each={props.items}>
        {(item) => (
          <li class="rounded border border-border bg-bg px-3 py-2">
            <span class="text-lg font-bold tabular-nums text-fg">{item.value}</span> <span class="text-sm text-muted">{item.label}</span>
          </li>
        )}
      </For>
    </ul>
  );
}

/**
 * A number input for a target such as "300 words". Empty means no target.
 * Uncontrolled on purpose: writing the parsed number back would turn a
 * half-typed "1." into "1" under the visitor's cursor.
 */
export function TargetInput(props: {
  id: string;
  label: string;
  onChange: (v: number | undefined) => void;
  hint?: string;
  /** Accept halves and tenths, e.g. a 1.5 minute slot. Counts stay whole numbers. */
  fractional?: boolean;
}) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="number"
        inputMode={props.fractional ? 'decimal' : 'numeric'}
        min="0"
        step={props.fractional ? 'any' : '1'}
        onInput={(e) => {
          const v = e.currentTarget.value.trim();
          const num = Number(v);
          props.onChange(v === '' || !Number.isFinite(num) || num < 0 ? undefined : props.fractional ? num : Math.floor(num));
        }}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        class="box-border min-h-11 w-32 rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
      />
      <Show when={props.hint}>
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      </Show>
    </div>
  );
}

/** One line on where a count stands against the visitor's goal. */
export function GoalNote(props: { status: GoalStatus; one: string; many: string; empty: string }) {
  const view = (): { tone: string; text: string } => {
    const s = props.status;
    const p = (v: number) => plural(v, props.one, props.many);
    switch (s.state) {
      case 'none':
        return { tone: 'text-muted', text: props.empty };
      case 'under':
        return { tone: 'text-fg', text: `${p(s.short)} to go before you reach the minimum.` };
      case 'within':
        return {
          tone: 'font-medium text-success',
          text: s.spare === null ? 'Goal reached.' : s.spare === 0 ? 'Within the limit, with nothing to spare.' : `Within the limit, with ${p(s.spare)} to spare.`,
        };
      case 'over':
        return { tone: 'font-medium text-danger', text: `${p(s.over)} over the limit. Cut that many to fit.` };
    }
  };
  return <span class={view().tone}>{view().text}</span>;
}
