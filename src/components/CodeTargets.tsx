import { createMemo, createSignal, For } from 'solid-js';
import { Button } from '../lib/zen';
import { generate, TARGETS, type Target } from '@core/request/generate';
import type { RequestModel } from '@core/request/model';

/**
 * A request written out in every target language, one at a time, with copy and
 * download. Shared by the code generator and the cURL converter.
 *
 * The language picker wraps onto a second line on a phone instead of scrolling
 * sideways, which is why it is not the one-row SegmentedControl.
 */
export default function CodeTargets(props: {
  id: string;
  request: RequestModel;
  /** The language shown first. The converter starts on fetch: the input is already cURL. */
  initial?: Target;
}) {
  const [target, setTarget] = createSignal<Target>(props.initial ?? 'curl');
  const [copied, setCopied] = createSignal(false);
  const code = createMemo(() => generate(props.request, target()));
  const file = () => TARGETS.find((t) => t.id === target())!.file;

  async function copy() {
    await navigator.clipboard.writeText(code());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([code() + '\n'], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = file();
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div class="space-y-3">
      <div role="radiogroup" aria-label="Language" class="flex flex-wrap gap-2">
        <For each={TARGETS}>
          {(t) => (
            <button
              type="button"
              role="radio"
              aria-checked={target() === t.id}
              onClick={() => {
                setTarget(t.id);
                setCopied(false);
              }}
              class={`min-h-11 rounded border px-3 text-sm font-medium transition ${
                target() === t.id ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-transparent text-fg hover:border-accent'
              }`}
            >
              {t.label}
            </button>
          )}
        </For>
      </div>
      <label class="sr-only" for={`${props.id}-code`}>
        Code
      </label>
      <textarea
        id={`${props.id}-code`}
        readOnly
        spellcheck={false}
        wrap="off"
        class="box-border h-72 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
        value={code()}
      />
      <div class="flex flex-wrap gap-2">
        <Button onClick={() => void copy()}>{copied() ? 'Copied' : 'Copy code'}</Button>
        <button
          type="button"
          onClick={download}
          class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent"
        >
          Download {file()}
        </button>
      </div>
    </div>
  );
}
