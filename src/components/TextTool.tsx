import { createMemo, createSignal, Show, type JSX } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';

/**
 * The shared body of the text codecs (Base64, URL, HTML entities, hex, Base32,
 * Unicode escapes): text in, text out, both ways, converted as you type.
 *
 * Imports zen, so only tool routes may import it; a landing page that did would
 * pull the component library into the budget-gated bundle.
 *
 * A decode that fails clears the output and says why, in the codec's own words
 * (see core/text/decode-error), rather than showing a stale or partial result
 * next to input that no longer produces it.
 */

export type Direction = 'encode' | 'decode';

const fill = (s: string, p: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? ''));

const UI = {
  direction: 'Direction',
  encode: 'Encode',
  decode: 'Decode',
  swap: 'Swap',
  swapHint: 'Move the result into the box above and convert it back',
  copy: 'Copy result',
  copied: 'Copied',
  download: 'Download .txt',
  counts: '{in} characters in, {out} out',
  failed: 'Something went wrong converting this text.',
};

export default function TextTool(props: {
  /** Prefix for element ids and the download's file name, e.g. "base64". */
  id: string;
  /** What the readable side is called, e.g. "Text". */
  plainLabel: string;
  /** What the encoded side is called, e.g. "Base64". */
  codedLabel: string;
  encode: (text: string) => string;
  decode: (text: string) => string;
  /** Per-tool settings. Given the direction so a setting that only affects one is not shown for the other. */
  options?: (direction: Direction) => JSX.Element;
}) {
  const [direction, setDirection] = createSignal<Direction>('encode');
  const [input, setInput] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  const result = createMemo((): { text: string; error: string } => {
    const text = input();
    if (text === '') return { text: '', error: '' };
    try {
      return { text: direction() === 'encode' ? props.encode(text) : props.decode(text), error: '' };
    } catch (err) {
      return { text: '', error: err instanceof Error && err.message ? err.message : UI.failed };
    }
  });

  const inLabel = () => (direction() === 'encode' ? props.plainLabel : props.codedLabel);
  const outLabel = () => (direction() === 'encode' ? props.codedLabel : props.plainLabel);
  const inId = () => `${props.id}-input`;
  const outId = () => `${props.id}-output`;
  const errId = () => `${props.id}-error`;
  const canUse = () => result().text !== '';

  function swap() {
    setInput(result().text);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
    setCopied(false);
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result().text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([result().text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${props.id}-${direction() === 'encode' ? 'encoded' : 'decoded'}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const box = 'box-border h-40 w-full rounded border bg-surface p-3 font-mono text-sm text-fg';

  return (
    <div class="mt-8 space-y-5">
      <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          aria-label={UI.direction}
          options={[
            { value: 'encode', label: UI.encode },
            { value: 'decode', label: UI.decode },
          ]}
          value={direction()}
          onChange={(d) => {
            setDirection(d);
            setCopied(false);
          }}
        />
        {props.options?.(direction())}
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium" for={inId()}>
          {inLabel()}
        </label>
        <textarea
          id={inId()}
          value={input()}
          onInput={(e) => {
            setInput(e.currentTarget.value);
            setCopied(false);
          }}
          spellcheck={false}
          aria-invalid={result().error ? 'true' : undefined}
          aria-describedby={result().error ? errId() : undefined}
          class={`${box} ${result().error ? 'border-danger' : 'border-border'}`}
        />
        <Show when={result().error}>
          <p id={errId()} class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {result().error}
          </p>
        </Show>
      </div>

      <div>
        <div class="mb-2 flex items-center justify-between gap-3">
          <label class="block text-sm font-medium" for={outId()}>
            {outLabel()}
          </label>
          <button
            type="button"
            onClick={swap}
            disabled={!canUse()}
            title={UI.swapHint}
            class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true" class="me-1.5">⇅</span>
            {UI.swap}
          </button>
        </div>
        <textarea id={outId()} readOnly value={result().text} class={`${box} border-border`} />
        <Show when={input() !== '' && !result().error}>
          <p class="mt-1 text-xs text-muted">
            {fill(UI.counts, {
              in: [...input()].length.toLocaleString('en'),
              out: [...result().text].length.toLocaleString('en'),
            })}
          </p>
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
          {UI.download}
        </button>
      </div>
    </div>
  );
}
