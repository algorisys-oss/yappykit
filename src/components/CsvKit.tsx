import { createSignal, For, Show, type JSX } from 'solid-js';
import { usePasteFiles, type FileFilter } from '../lib/paste';
import type { TableSession } from '../lib/table-worker';
import { MAX_FILE_BYTES, type View } from '@core/tabular/session';

/**
 * The pieces every CSV tool shares: opening a file into the table worker, and
 * showing a table that scrolls inside its own box. A table as wide as its
 * data would otherwise push a phone's page sideways.
 */

export const ACCEPT =
  '.csv,.tsv,.txt,.xlsx,.xls,text/csv,text/tab-separated-values,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const isTable: FileFilter = (f) => /\.(csv|tsv|txt|xlsx?)$/i.test(f.name) || /csv|tab-separated|sheet|excel/.test(f.type);

export const selectClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';
export const quietButton =
  'inline-flex min-h-11 cursor-pointer items-center rounded border border-border bg-bg px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-60';

export interface Opened {
  name: string;
  view: View;
  skippedSheets?: string[];
}

const mb = (n: number) => `${Math.round(n / 1024 / 1024)} MB`;

/** File picker, drop zone, paste and a sample, all feeding the worker. */
export function CsvOpen(props: {
  id: string;
  session: TableSession;
  sample: { name: string; text: string };
  onOpen: (o: Opened) => void;
}) {
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [dragging, setDragging] = createSignal(false);

  async function open(name: string, bytes: ArrayBuffer) {
    setBusy(true);
    setError('');
    const r = await props.session.request({ type: 'load', name, bytes });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (r.type === 'view') props.onOpen({ name, view: r.view, skippedSheets: r.skippedSheets });
  }

  async function accept(file: File) {
    // Checked here as well as in the worker, so a huge file is never read into memory at all.
    if (file.size > MAX_FILE_BYTES) {
      return setError(`This file is ${mb(file.size)}. The limit is ${mb(MAX_FILE_BYTES)}, because the whole table is held in this tab's memory. Split the file and work on each part.`);
    }
    await open(file.name, await file.arrayBuffer());
  }

  usePasteFiles(isTable, (files) => void accept(files[0]!));

  return (
    <div class="space-y-3">
      <div
        class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}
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
          void accept(f);
        }}
      >
        <label class="mb-2 block text-sm font-medium" for={props.id}>
          CSV file
        </label>
        <input
          id={props.id}
          type="file"
          accept={ACCEPT}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void accept(f);
          }}
          class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
        />
        <p class="mt-2 text-xs text-muted">
          CSV, TSV or Excel. Drop it here or paste it. It is read on this device and never uploaded.
        </p>
        <button
          type="button"
          class="mt-3 cursor-pointer border-0 bg-transparent p-0 text-sm font-medium text-accent underline"
          onClick={() => void open(props.sample.name, new TextEncoder().encode(props.sample.text).buffer as ArrayBuffer)}
        >
          Try sample data
        </button>
      </div>
      <Show when={busy()}>
        <p class="text-sm text-muted" role="status">
          Reading the file…
        </p>
      </Show>
      <Show when={error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}

/** One line about the open file. */
export function OpenedLine(props: { opened: Opened }) {
  return (
    <p class="text-sm text-muted">
      <span class="break-all font-medium text-fg">{props.opened.name}</span> ·{' '}
      {props.opened.view.rowCount.toLocaleString('en')} rows · {props.opened.view.headers.length} columns
      <Show when={props.opened.skippedSheets}>
        {(s) => <> · only the first sheet is read; {s().length === 1 ? 'one other sheet was' : `${s().length} other sheets were`} left out</>}
      </Show>
    </p>
  );
}

/** A table that scrolls inside its own box, sideways and down. */
export function TablePreview(props: { view: View; label: string; blanks?: boolean }) {
  const more = () => props.view.rowCount - props.view.rows.length;
  return (
    <div>
      <div class="max-h-[28rem] max-w-full overflow-auto rounded border border-border" role="region" aria-label={props.label} tabindex="0">
        <table class="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              <For each={props.view.headers}>
                {(h) => (
                  <th class="sticky top-0 whitespace-nowrap border-b border-border bg-surface px-3 py-2 text-start font-medium text-fg">
                    {h}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={props.view.rows}>
              {(row) => (
                <tr class="border-t border-border">
                  <For each={row}>
                    {(cell) => (
                      <Show
                        when={!(props.blanks && cell.trim() === '')}
                        fallback={<td class="bg-danger-soft px-3 py-1.5 text-xs italic text-muted">blank</td>}
                      >
                        <td class="max-w-64 overflow-hidden text-ellipsis whitespace-nowrap px-3 py-1.5 text-fg" title={cell.length > 40 ? cell : undefined}>
                          {cell}
                        </td>
                      </Show>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <p class="mt-2 text-xs text-muted">
        <Show when={more() > 0} fallback={`${props.view.rowCount.toLocaleString('en')} rows.`}>
          Showing the first {props.view.rows.length} of {props.view.rowCount.toLocaleString('en')} rows. The download has them all.
        </Show>
      </p>
    </div>
  );
}

/** Labelled counts in one wrapping row. */
export function Stats(props: { items: readonly (readonly [string, string | number])[] }) {
  return (
    <dl class="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
      <For each={props.items}>
        {([label, value]) => (
          <span class="whitespace-nowrap">
            <dt class="inline">{label}</dt>{' '}
            <dd class="ms-0 inline font-medium text-fg">{typeof value === 'number' ? value.toLocaleString('en') : value}</dd>
          </span>
        )}
      </For>
    </dl>
  );
}

/** A column picker by position, since header names can repeat. */
export function ColumnSelect(props: {
  id: string;
  label: string;
  headers: readonly string[];
  value: number | null;
  onChange: (c: number | null) => void;
  none?: string;
}) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <select
        id={props.id}
        class={selectClass}
        value={props.value === null ? '' : String(props.value)}
        onChange={(e) => props.onChange(e.currentTarget.value === '' ? null : Number(e.currentTarget.value))}
      >
        <Show when={props.none}>
          <option value="">{props.none}</option>
        </Show>
        <For each={props.headers}>{(h, i) => <option value={String(i())}>{h}</option>}</For>
      </select>
    </div>
  );
}

/** Tick boxes for choosing several columns. */
export function ColumnChecks(props: {
  legend: string;
  hint?: string;
  headers: readonly string[];
  value: readonly number[];
  onChange: (c: number[]) => void;
}) {
  const toggle = (c: number) =>
    props.onChange(props.value.includes(c) ? props.value.filter((x) => x !== c) : [...props.value, c].sort((a, b) => a - b));
  return (
    <fieldset class="m-0 min-w-0 border-0 p-0">
      <legend class="mb-1 p-0 text-sm font-medium">{props.legend}</legend>
      <Show when={props.hint}>
        <p class="mb-2 mt-0 text-xs text-muted">{props.hint}</p>
      </Show>
      <div class="flex flex-wrap gap-2">
        <For each={props.headers}>
          {(h, i) => (
            <label
              class={`inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded border px-3 text-sm ${
                props.value.includes(i()) ? 'border-accent bg-accent-soft text-fg' : 'border-border bg-bg text-fg'
              }`}
            >
              <input type="checkbox" checked={props.value.includes(i())} onChange={() => toggle(i())} class="m-0" />
              <span class="truncate">{h}</span>
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}

export function Panel(props: { children: JSX.Element }) {
  return <div class="space-y-4 rounded border border-border p-4">{props.children}</div>;
}
