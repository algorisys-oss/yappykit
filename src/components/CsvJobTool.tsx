import { createSignal, For, Show, type JSX } from 'solid-js';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { NO_WORKERS, useCsvJob } from '../lib/csv-worker';
import { usePasteFiles, type FileFilter } from '../lib/paste';
import { DELIMITERS, MAX_INPUT_CHARS, type Delimiter } from '@core/csv/csv';
import type { CsvJob, CsvOutput } from '@core/csv/jobs';
import type { AnyToolKey } from '../i18n/routes';
import { quietButton, selectClass } from './CsvKit';

/**
 * The shared body of the CSV text tools (CSV to JSON, the formatter, the
 * validator, the delimiter converters, the column merger and splitter): CSV
 * pasted or opened from a file, the page's options, and the worker's outputs,
 * each with Copy and Download.
 *
 * The page owns the input (createCsvInput) because some options depend on
 * it: the column pickers need the header row. The page also builds the job,
 * reading every option it needs, so a change to any of them re-runs it.
 */

export interface CsvInput {
  text: () => string;
  setText: (t: string) => void;
  /** The opened file's name, or '' for typed or pasted text. */
  name: () => string;
  setName: (n: string) => void;
  /** How to split the input: 'auto' detects it from the first rows. */
  readAs: () => Delimiter | 'auto';
  setReadAs: (d: Delimiter | 'auto') => void;
}

export function createCsvInput(readAs: Delimiter | 'auto' = 'auto'): CsvInput {
  const [text, setText] = createSignal('');
  const [name, setName] = createSignal('');
  const [read, setRead] = createSignal<Delimiter | 'auto'>(readAs);
  return { text, setText, name, setName, readAs: read, setReadAs: setRead };
}

const ACCEPT = '.csv,.tsv,.tab,.psv,.txt,text/csv,text/tab-separated-values,text/plain';
const isDelimited: FileFilter = (f) => /\.(csv|tsv|tab|psv|txt)$/i.test(f.name) || /csv|tab-separated|text\/plain/.test(f.type);

// A character takes at least one byte and at most three per UTF-16 unit, so a
// file over three times the limit cannot fit and is refused before it is read.
const MAX_FILE_BYTES = MAX_INPUT_CHARS * 3;

const box = 'box-border block w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg';

/** Shows the worker's outputs only where the browser can run it. */
export default function CsvJobTool(props: {
  id: string;
  tool: AnyToolKey;
  input: CsvInput;
  /** The job for the current input and options, or null when something is still missing. */
  job: () => CsvJob | null;
  /** Shown in place of outputs while job() is null and there is text. */
  waiting?: string;
  inputLabel: string;
  placeholder: string;
  sample: { name: string; text: string };
  /** Called after the sample is loaded, so a page can set options that suit it. */
  onSample?: () => void;
  /** Show the "Read as" picker. Off where the page fixes the input's delimiter. */
  readAs?: boolean;
  /** Options, shown between the input and the outputs. */
  children?: JSX.Element;
  /** A line under the input box, such as a hint about what was pasted. */
  hint?: () => string;
  outputRows?: number;
}) {
  const supported = evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported;
  return (
    <Show
      when={supported}
      fallback={
        <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {NO_WORKERS}
        </p>
      }
    >
      <Body {...props} />
    </Show>
  );
}

function Body(props: Parameters<typeof CsvJobTool>[0]) {
  const inp = props.input;
  const [fileError, setFileError] = createSignal('');
  const [dragging, setDragging] = createSignal(false);
  const [copied, setCopied] = createSignal<number | null>(null);
  const { result, busy } = useCsvJob(() => (inp.text().trim() ? props.job() : null));

  const inId = () => `${props.id}-input`;
  const fileId = () => `${props.id}-file`;
  const readAsId = () => `${props.id}-read-as`;

  function setInput(text: string, name: string) {
    inp.setText(text);
    inp.setName(name);
    setFileError('');
    setCopied(null);
  }

  async function open(file: File) {
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`This file is ${(file.size / 1_000_000).toFixed(1)} MB. These tools take up to 5 MB of text at a time: split the file and run it in parts.`);
      return;
    }
    try {
      setInput(await file.text(), file.name);
    } catch {
      setFileError('This file could not be read. If it is open in another program, close it there and try again.');
    }
  }

  usePasteFiles(isDelimited, (files) => void open(files[0]!));

  const garbled = () => inp.text().includes('�');
  const outputs = (): CsvOutput[] => {
    const r = result();
    return r?.ok ? r.outputs : [];
  };
  const notes = () => {
    const r = result();
    return r?.ok ? r.notes : [];
  };
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };
  const hasText = () => inp.text().trim() !== '';

  async function copy(i: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      setTimeout(() => setCopied((k) => (k === i ? null : k)), 1500);
    } catch {
      setFileError('The browser did not allow copying. Select the text in the box and copy it by hand, or download it.');
    }
  }

  function download(o: CsvOutput) {
    const url = URL.createObjectURL(new Blob([o.text], { type: o.mime ?? 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = o.filename!;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div class="mt-8 space-y-6">
      <div
        class={`space-y-3 rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}
        onDragOver={(e) => {
          if (!e.dataTransfer?.types.includes('Files')) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          const f = e.dataTransfer?.files[0];
          setDragging(false);
          if (!f) return;
          e.preventDefault();
          void open(f);
        }}
      >
        <div class="flex flex-wrap items-end justify-between gap-2">
          <label class="block text-sm font-medium" for={inId()}>
            {props.inputLabel}
            <Show when={inp.name()}>
              <span class="ms-2 break-all font-normal text-muted">from {inp.name()}</span>
            </Show>
          </label>
          <div class="flex flex-wrap gap-2">
            <button type="button" class={quietButton} onClick={() => document.getElementById(fileId())?.click()}>
              Open a file
            </button>
            <Show
              when={hasText()}
              fallback={
                <button
                  type="button"
                  class={quietButton}
                  onClick={() => {
                    setInput(props.sample.text, props.sample.name);
                    props.onSample?.();
                  }}
                >
                  Try a sample
                </button>
              }
            >
              <button type="button" class={quietButton} onClick={() => setInput('', '')}>
                Clear
              </button>
            </Show>
          </div>
        </div>
        <input
          id={fileId()}
          type="file"
          accept={ACCEPT}
          class="sr-only"
          tabindex="-1"
          aria-hidden="true"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void open(f);
          }}
        />
        <textarea
          id={inId()}
          rows={10}
          wrap="off"
          value={inp.text()}
          onInput={(e) => {
            inp.setText(e.currentTarget.value);
            if (!e.currentTarget.value) inp.setName('');
            setCopied(null);
          }}
          placeholder={props.placeholder}
          spellcheck={false}
          class={`${box} overflow-auto`}
        />
        <p class="m-0 text-xs text-muted">
          Paste CSV, open a .csv, .tsv or .txt file, or drop one here. Up to 5 MB. It is read on this device and never uploaded.
        </p>
        <Show when={garbled()}>
          <p class="m-0 text-xs text-fg">
            Some characters show as �: the file is not UTF-8. Save it as "CSV UTF-8" in Excel, or re-save it as UTF-8 in a text editor,
            and open it again.
          </p>
        </Show>
        <Show when={props.hint?.()}>{(h) => <p class="m-0 text-xs text-fg">{h()}</p>}</Show>
      </div>

      <Show when={fileError()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {fileError()}
        </p>
      </Show>

      <Show when={props.readAs !== false || props.children}>
        <div class="space-y-4 rounded border border-border p-4">
          <Show when={props.readAs !== false}>
            <div class="max-w-64">
              <label class="mb-1 block text-sm font-medium" for={readAsId()}>
                Columns are separated by
              </label>
              <select
                id={readAsId()}
                class={selectClass}
                value={inp.readAs()}
                onChange={(e) => inp.setReadAs(e.currentTarget.value as Delimiter | 'auto')}
              >
                <option value="auto">Detect it for me</option>
                <For each={DELIMITERS}>{(d) => <option value={d.value}>{d.label}</option>}</For>
              </select>
            </div>
          </Show>
          {props.children}
        </div>
      </Show>

      <Show when={busy() && inp.text().length > 200_000}>
        <p class="text-sm text-muted" role="status">
          Reading the CSV…
        </p>
      </Show>

      <Show when={hasText() && !props.job() && props.waiting}>
        <p class="text-sm text-muted">{props.waiting}</p>
      </Show>

      <Show when={error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>

      <Show when={outputs().length > 0}>
        <div class="space-y-5" aria-busy={busy()}>
          <ul class="m-0 list-none space-y-1 p-0 text-sm text-fg" role="status">
            <For each={notes()}>{(n) => <li>{n}</li>}</For>
          </ul>
          <For each={outputs()}>
            {(o, i) => {
              const boxId = () => `${props.id}-out-${i()}`;
              return (
                <div>
                  <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label class="block text-sm font-medium" for={boxId()}>
                      {o.label}
                    </label>
                    <div class="flex flex-wrap gap-2">
                      <button type="button" class={quietButton} onClick={() => void copy(i(), o.text)} aria-label={`Copy ${o.label}`}>
                        {copied() === i() ? 'Copied' : 'Copy'}
                      </button>
                      <Show when={o.filename}>
                        <button type="button" class={quietButton} onClick={() => download(o)}>
                          Download {o.filename}
                        </button>
                      </Show>
                    </div>
                  </div>
                  <textarea id={boxId()} readOnly rows={props.outputRows ?? 12} wrap="off" value={o.text} spellcheck={false} class={`${box} overflow-auto`} />
                </div>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
}
