import { createSignal, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import type { ExtractKind } from '@core/text/extract';
import type { AnyToolKey } from '../i18n/routes';
import { copyText, createScan, downloadText, n, ScanError, ScanGate, secondaryButton, textareaClass } from './ScanTool';

/**
 * The shared body of the extractors (emails, links, phone numbers, numbers):
 * paste anything, get a count and one item per line, ready to copy.
 *
 * Imports zen, so only tool routes may import it.
 */
export default function ExtractTool(props: {
  tool: AnyToolKey;
  kind: ExtractKind;
  /** What one result is called, singular and plural: ["email address", "email addresses"]. */
  noun: [string, string];
  placeholder: string;
  /** A line under the result about what the pattern does and does not catch. */
  note?: JSX.Element;
}) {
  const [input, setInput] = createSignal('');
  const [dedupe, setDedupe] = createSignal(true);
  const [copied, setCopied] = createSignal(false);

  const view = createScan(() =>
    input().trim() === '' ? null : { job: 'extract', kind: props.kind, text: input(), dedupe: dedupe() },
  );

  const done = () => {
    const v = view();
    return v.kind === 'done' && v.result.job === 'extract' ? v.result : null;
  };
  const output = () => done()?.items.join('\n') ?? '';
  const noun = (k: number) => (k === 1 ? props.noun[0] : props.noun[1]);

  const summary = () => {
    const r = done();
    if (!r) return '';
    if (r.items.length === 0) return `No ${props.noun[1]} found.`;
    const repeats = r.found - r.items.length;
    const extra = repeats > 0 ? ` (${n(r.found)} in the text, ${n(repeats)} ${repeats === 1 ? 'repeat' : 'repeats'} left out)` : '';
    return `${n(r.items.length)} ${noun(r.items.length)}${dedupe() ? ' found, each listed once' : ' found'}${extra}.`;
  };

  return (
    <ScanGate tool={props.tool}>
      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for={`${props.tool}-input`}>
            Text to search
          </label>
          <textarea
            id={`${props.tool}-input`}
            value={input()}
            placeholder={props.placeholder}
            onInput={(e) => {
              setInput(e.currentTarget.value);
              setCopied(false);
            }}
            spellcheck={false}
            class={textareaClass}
          />
        </div>

        <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-fg">
          <input type="checkbox" checked={dedupe()} onChange={(e) => setDedupe(e.currentTarget.checked)} />
          List each one once
        </label>

        <ScanError view={view()} />

        <div>
          <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <label class="block text-sm font-medium" for={`${props.tool}-output`}>
              Found, one per line
            </label>
            <p class="m-0 text-sm text-fg" role="status">
              {summary()}
            </p>
          </div>
          <textarea id={`${props.tool}-output`} readOnly value={output()} spellcheck={false} class={`${textareaClass} font-mono`} />
          <Show when={props.note}>
            <p class="mt-1 text-xs text-muted">{props.note}</p>
          </Show>
        </div>

        <div class="flex flex-wrap gap-2">
          <Button onClick={() => void copyText(output(), setCopied)} disabled={output() === ''}>
            {copied() ? 'Copied' : 'Copy list'}
          </Button>
          <button
            type="button"
            onClick={() => downloadText(output(), `${props.tool}.txt`)}
            disabled={output() === ''}
            class={secondaryButton}
          >
            Download .txt
          </button>
        </div>
      </div>
    </ScanGate>
  );
}
