import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';
import { capMessage } from '@core/social/cap';
import { extractTags, formatTags, sortTags, type TagKind } from '@core/social/tags';
import { copyText, downloadText, secondaryButton, textareaClass } from './ScanTool';

/**
 * The shared body of Extract Hashtags and Extract Mentions: paste a post or a
 * comment export, get each tag once with how often it appears, ready to paste
 * as one line or a column.
 *
 * Runs on the main thread: one regular-expression pass, capped by
 * core/social/cap. Imports zen, so only tool routes may import it.
 */

const n = (v: number) => v.toLocaleString('en');
// A table of thousands of rows helps nobody; the copy box always has every tag.
const SHOWN = 300;

export default function TagExtractTool(props: {
  id: string;
  kind: TagKind;
  /** What one result is called, singular and plural. */
  noun: [string, string];
  /** The table's first column heading. */
  column: string;
  placeholder: string;
  note: string;
}) {
  const [input, setInput] = createSignal('');
  const [order, setOrder] = createSignal<'appearance' | 'count'>('appearance');
  const [layout, setLayout] = createSignal<'line' | 'column'>('line');
  const [copied, setCopied] = createSignal(false);

  const tooLong = createMemo(() => capMessage(input().length));
  const result = createMemo(() => (tooLong() ? null : extractTags(input(), props.kind)));
  const items = createMemo(() => sortTags(result()?.items ?? [], order()));
  const output = createMemo(() => formatTags(items(), layout()));
  const noun = (k: number) => (k === 1 ? props.noun[0] : props.noun[1]);

  const summary = () => {
    const r = result();
    if (!r || input().trim() === '') return '';
    if (r.items.length === 0) return `No ${props.noun[1]} found.`;
    const repeats = r.total - r.items.length;
    const extra = repeats > 0 ? ` (${n(r.total)} in the text)` : '';
    return `${n(r.items.length)} ${noun(r.items.length)} found, each listed once${extra}.`;
  };

  return (
    <div class="mt-8 space-y-5">
      <div>
        <label class="mb-2 block text-sm font-medium" for={`${props.id}-input`}>
          Text to search
        </label>
        <textarea
          id={`${props.id}-input`}
          value={input()}
          placeholder={props.placeholder}
          onInput={(e) => {
            setInput(e.currentTarget.value);
            setCopied(false);
          }}
          spellcheck={false}
          aria-invalid={tooLong() ? 'true' : undefined}
          aria-describedby={tooLong() ? `${props.id}-error` : undefined}
          class={textareaClass}
        />
        <Show when={tooLong()}>
          <p id={`${props.id}-error`} class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {tooLong()}
          </p>
        </Show>
      </div>

      <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          aria-label="Order"
          options={[
            { value: 'appearance', label: 'As they appear' },
            { value: 'count', label: 'Most used first' },
          ]}
          value={order()}
          onChange={setOrder}
        />
        <SegmentedControl
          aria-label="Copy as"
          options={[
            { value: 'line', label: 'One line' },
            { value: 'column', label: 'A column' },
          ]}
          value={layout()}
          onChange={(v) => {
            setLayout(v);
            setCopied(false);
          }}
        />
      </div>

      <div>
        <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <label class="block text-sm font-medium" for={`${props.id}-output`}>
            Ready to paste
          </label>
          <p class="m-0 text-sm text-fg" role="status">
            {summary()}
          </p>
        </div>
        <textarea id={`${props.id}-output`} readOnly value={output()} spellcheck={false} class={`${textareaClass} font-mono`} />
        <p class="mt-1 text-xs text-muted">{props.note}</p>
      </div>

      <div class="flex flex-wrap gap-2">
        <Button onClick={() => void copyText(output(), setCopied)} disabled={output() === ''}>
          {copied() ? 'Copied' : 'Copy list'}
        </Button>
        <button type="button" onClick={() => downloadText(output(), `${props.id}.txt`)} disabled={output() === ''} class={secondaryButton}>
          Download .txt
        </button>
      </div>

      <Show when={items().length > 0}>
        <table class="w-full border-collapse text-sm">
          <caption class="mb-2 text-left text-base font-bold">How often each one appears</caption>
          <thead>
            <tr class="border-b border-border text-left text-muted">
              <th scope="col" class="py-1.5 pr-3 font-medium">
                {props.column}
              </th>
              <th scope="col" class="py-1.5 text-right font-medium">
                Times used
              </th>
            </tr>
          </thead>
          <tbody>
            <For each={items().slice(0, SHOWN)}>
              {(item) => (
                <tr class="border-b border-border">
                  <td class="break-all py-1.5 pr-3 font-mono text-fg">{item.tag}</td>
                  <td class="py-1.5 text-right font-mono tabular-nums text-fg">{n(item.count)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <Show when={items().length > SHOWN}>
          <p class="text-xs text-muted">
            The table shows the first {SHOWN}. The box above has all {n(items().length)}.
          </p>
        </Show>
      </Show>
    </div>
  );
}
