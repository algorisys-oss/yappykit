import { createMemo, createSignal, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';

/**
 * The shared body of the one-way text tools (case, slugs, minifiers,
 * formatters): text in, text out, converted as you type. TextTool is the
 * two-way sibling for codecs that encode and decode.
 *
 * Imports zen, so only tool routes may import it.
 *
 * A transform that throws clears the output and shows its message, so a
 * formatter never leaves a stale result next to input it no longer matches.
 */

const UI = {
  copy: 'Copy result',
  copied: 'Copied',
  download: 'Download',
  failed: 'Something went wrong with this text.',
};

const bytes = (s: string) => new TextEncoder().encode(s).length;

/** "2,048 bytes to 1,310 bytes (36% smaller)", for the minifiers. */
export function sizeNote(input: string, output: string): string {
  const a = bytes(input);
  const b = bytes(output);
  const pct = a === 0 ? 0 : Math.round(((a - b) / a) * 100);
  const change = pct >= 0 ? `${pct}% smaller` : `${-pct}% larger`;
  return `${a.toLocaleString('en')} bytes to ${b.toLocaleString('en')} bytes (${change})`;
}

export default function TransformTool(props: {
  /** Prefix for element ids and the download's file name. */
  id: string;
  inputLabel: string;
  outputLabel: string;
  transform: (text: string) => string;
  /** Per-tool settings, shown above the input. */
  options?: JSX.Element;
  placeholder?: string;
  /** A line under the output, e.g. the size saved. Given the input and the result. */
  note?: (input: string, output: string) => string;
  /** File extension for the download, without the dot. */
  extension?: string;
  /** Monospace for code; off for prose. Default on. */
  mono?: boolean;
}) {
  const [input, setInput] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  const result = createMemo((): { text: string; error: string } => {
    const text = input();
    if (text === '') return { text: '', error: '' };
    try {
      return { text: props.transform(text), error: '' };
    } catch (err) {
      return { text: '', error: err instanceof Error && err.message ? err.message : UI.failed };
    }
  });

  const inId = () => `${props.id}-input`;
  const outId = () => `${props.id}-output`;
  const errId = () => `${props.id}-error`;
  const canUse = () => result().text !== '';

  async function copyResult() {
    await navigator.clipboard.writeText(result().text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const ext = props.extension ?? 'txt';
    const url = URL.createObjectURL(new Blob([result().text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${props.id}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const box = () =>
    `h-48 box-border w-full rounded border bg-surface p-3 text-sm text-fg ${props.mono === false ? '' : 'font-mono'}`;

  return (
    <div class="mt-8 space-y-5">
      <Show when={props.options}>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">{props.options}</div>
      </Show>

      <div>
        <label class="mb-2 block text-sm font-medium" for={inId()}>
          {props.inputLabel}
        </label>
        <textarea
          id={inId()}
          value={input()}
          placeholder={props.placeholder}
          onInput={(e) => {
            setInput(e.currentTarget.value);
            setCopied(false);
          }}
          spellcheck={false}
          aria-invalid={result().error ? 'true' : undefined}
          aria-describedby={result().error ? errId() : undefined}
          class={`${box()} ${result().error ? 'border-danger' : 'border-border'}`}
        />
        <Show when={result().error}>
          <p id={errId()} class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {result().error}
          </p>
        </Show>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium" for={outId()}>
          {props.outputLabel}
        </label>
        <textarea id={outId()} readOnly value={result().text} class={`${box()} border-border`} />
        <Show when={props.note && canUse()}>
          <p class="mt-1 text-xs text-muted">{props.note!(input(), result().text)}</p>
        </Show>
      </div>

      <div class="flex flex-wrap gap-2">
        <Button onClick={() => void copyResult()} disabled={!canUse()}>
          {copied() ? UI.copied : UI.copy}
        </Button>
        <button
          type="button"
          onClick={download}
          disabled={!canUse()}
          class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {UI.download} .{props.extension ?? 'txt'}
        </button>
      </div>
    </div>
  );
}
