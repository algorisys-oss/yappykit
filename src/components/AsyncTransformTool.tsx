import { createEffect, createSignal, on, onCleanup, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';

/**
 * TransformTool for transforms that run in a worker: text in, text out, with
 * the work done off the main thread. Typing waits a moment before starting a
 * job, and a new keystroke cancels the job in flight (its worker is
 * terminated), so a slow parse of a big file never piles up behind itself.
 *
 * While a job runs the old output is cleared rather than left next to input
 * it no longer matches. Imports zen, so only tool routes may import it.
 */

const DEBOUNCE_MS = 300;

export default function AsyncTransformTool(props: {
  id: string;
  inputLabel: string;
  outputLabel: string;
  /** Called with the text and an AbortSignal to hand to runOnce. */
  transform: (text: string, signal: AbortSignal) => Promise<string>;
  /** Anything the transform reads besides the text, so a change of option reruns it. */
  deps?: () => unknown;
  options?: JSX.Element;
  placeholder?: string;
  note?: (input: string, output: string) => string;
  extension?: string;
}) {
  const [input, setInput] = createSignal('');
  const [output, setOutput] = createSignal('');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  let timer = 0;
  let controller: AbortController | null = null;

  createEffect(
    on([input, () => props.deps?.()], ([text]) => {
      clearTimeout(timer);
      controller?.abort();
      setOutput('');
      setError('');
      setCopied(false);
      if (text === '') {
        setBusy(false);
        return;
      }
      setBusy(true);
      timer = window.setTimeout(() => {
        const mine = new AbortController();
        controller = mine;
        props.transform(text, mine.signal).then(
          (out) => {
            if (mine.signal.aborted) return;
            setOutput(out);
            setBusy(false);
          },
          (err: unknown) => {
            if (mine.signal.aborted) return;
            setError(err instanceof Error && err.message ? err.message : 'Something went wrong with this code.');
            setBusy(false);
          },
        );
      }, DEBOUNCE_MS);
    }),
  );
  onCleanup(() => {
    clearTimeout(timer);
    controller?.abort();
  });

  const inId = () => `${props.id}-input`;
  const outId = () => `${props.id}-output`;
  const errId = () => `${props.id}-error`;
  const canUse = () => output() !== '';

  async function copyResult() {
    await navigator.clipboard.writeText(output());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${props.id}.${props.extension ?? 'txt'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const box = 'h-56 box-border w-full rounded border bg-surface p-3 font-mono text-sm text-fg';

  return (
    <div class="mt-8 space-y-5">
      <Show when={props.options}>
        <div class="flex flex-wrap items-end gap-x-6 gap-y-3">{props.options}</div>
      </Show>
      <div>
        <label class="mb-2 block text-sm font-medium" for={inId()}>
          {props.inputLabel}
        </label>
        <textarea
          id={inId()}
          value={input()}
          placeholder={props.placeholder}
          onInput={(e) => setInput(e.currentTarget.value)}
          spellcheck={false}
          aria-invalid={error() ? 'true' : undefined}
          aria-describedby={error() ? errId() : undefined}
          class={`${box} ${error() ? 'border-danger' : 'border-border'}`}
        />
        <Show when={error()}>
          <p id={errId()} class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium" for={outId()}>
          {props.outputLabel}
        </label>
        <textarea id={outId()} readOnly value={output()} placeholder={busy() ? 'Working…' : ''} class={`${box} border-border`} />
        <p class="mt-1 min-h-4 text-xs text-muted" role="status">
          {busy() ? 'Working…' : canUse() && props.note ? props.note(input(), output()) : ''}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button onClick={() => void copyResult()} disabled={!canUse()}>
          {copied() ? 'Copied' : 'Copy result'}
        </Button>
        <button
          type="button"
          onClick={download}
          disabled={!canUse()}
          class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          Download .{props.extension ?? 'txt'}
        </button>
      </div>
    </div>
  );
}
