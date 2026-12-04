import { createEffect, createSignal, For, on, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { HexViewerPreview } from '../devtool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { detectCapabilities } from '@core/capability';
import {
  BYTES_PER_ROW,
  formatRows,
  inspectBytes,
  NeedleError,
  offsetDigits,
  parseNeedle,
  parseOffset,
  type HexRow,
  type Inspected,
} from '@core/hexview/hexview';
import copy from '../../catalogue/hex-viewer/copy';

/** Only this many bytes are read and drawn at once, so a 4 GB file costs the same as a 4 KB one. */
const WINDOW_ROWS = 32;
const WINDOW = WINDOW_ROWS * BYTES_PER_ROW;

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg';
const quiet =
  'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

const size = (n: number) =>
  n < 1024
    ? `${n.toLocaleString('en')} bytes`
    : n < 1024 * 1024
      ? `${(n / 1024).toFixed(1)} KB (${n.toLocaleString('en')} bytes)`
      : `${(n / 1024 / 1024).toFixed(2)} MB (${n.toLocaleString('en')} bytes)`;

const hex = (n: number) => `0x${n.toString(16)}`;

type SearchState =
  | { kind: 'idle' }
  | { kind: 'running'; fraction: number }
  | { kind: 'found'; offset: number; wrapped: boolean }
  | { kind: 'none' }
  | { kind: 'error'; message: string };

/** Hex Viewer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('hex-viewer', copy);
  const canSearch = detectCapabilities().webWorkers;

  const [file, setFile] = createSignal<File | null>(null);
  const [start, setStart] = createSignal(0);
  const [rows, setRows] = createSignal<HexRow[]>([]);
  const [selected, setSelected] = createSignal(0);
  const [selLength, setSelLength] = createSignal(1);
  const [littleEndian, setLittleEndian] = createSignal(true);
  const [inspected, setInspected] = createSignal<Inspected | null>(null);
  const [readError, setReadError] = createSignal('');
  const [goto, setGoto] = createSignal('');
  const [gotoError, setGotoError] = createSignal('');
  const [needle, setNeedle] = createSignal('');
  const [needleMode, setNeedleMode] = createSignal<'hex' | 'text'>('text');
  const [search, setSearch] = createSignal<SearchState>({ kind: 'idle' });

  const fileSize = () => file()?.size ?? 0;
  const digits = () => offsetDigits(fileSize());
  const lastStart = () => Math.max(0, Math.ceil(fileSize() / BYTES_PER_ROW) * BYTES_PER_ROW - WINDOW);
  const rowStart = (offset: number) => Math.floor(offset / BYTES_PER_ROW) * BYTES_PER_ROW;

  function accept(f: File) {
    stopSearch();
    setReadError('');
    setGotoError('');
    setSearch({ kind: 'idle' });
    setSelected(0);
    setSelLength(1);
    setStart(0);
    setFile(f);
  }

  usePasteFiles(anyFile, (files) => accept(files[0]!));

  // Reads only the visible window. A newer read wins over a slower older one.
  let readId = 0;
  createEffect(
    on([file, start], async ([f, s]) => {
      const id = ++readId;
      if (!f) return setRows([]);
      try {
        const bytes = new Uint8Array(await f.slice(s, s + WINDOW).arrayBuffer());
        if (id === readId) setRows(formatRows(bytes, s, digits()));
      } catch {
        if (id === readId) setReadError('This file could not be read. It may have been moved or deleted since you picked it.');
      }
    }),
  );

  let inspectId = 0;
  createEffect(
    on([file, selected, littleEndian], async ([f, sel, le]) => {
      const id = ++inspectId;
      if (!f || f.size === 0) return setInspected(null);
      try {
        const bytes = new Uint8Array(await f.slice(sel, sel + 8).arrayBuffer());
        if (id === inspectId) setInspected(bytes.length ? inspectBytes(bytes, le) : null);
      } catch {
        if (id === inspectId) setInspected(null);
      }
    }),
  );

  /** Select a byte, and scroll the window only if the byte is outside it. */
  function select(offset: number, length = 1) {
    const o = Math.min(Math.max(offset, 0), Math.max(fileSize() - 1, 0));
    setSelected(o);
    setSelLength(length);
    if (o < start() || o >= start() + WINDOW) {
      setStart(Math.min(lastStart(), Math.max(0, rowStart(o) - 4 * BYTES_PER_ROW)));
    }
  }

  function page(delta: number) {
    const s = Math.min(lastStart(), Math.max(0, start() + delta));
    setStart(s);
    setSelected(Math.min(Math.max(selected(), s), Math.min(s + WINDOW, fileSize()) - 1));
    setSelLength(1);
  }

  function onGridKey(e: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -BYTES_PER_ROW,
      ArrowDown: BYTES_PER_ROW,
      PageUp: -WINDOW,
      PageDown: WINDOW,
    };
    if (e.key === 'Home') select(0);
    else if (e.key === 'End') select(fileSize() - 1);
    else if (e.key in moves) select(selected() + moves[e.key]!);
    else return;
    e.preventDefault();
  }

  function onGridClick(e: MouseEvent) {
    const el = (e.target as Element).closest('[data-off]');
    if (el) select(Number(el.getAttribute('data-off')));
  }

  function jump(e: Event) {
    e.preventDefault();
    const o = parseOffset(goto());
    if (o === null) return setGotoError('Type an offset as a number, such as 4096, or in hex, such as 0x1000.');
    if (o >= fileSize()) return setGotoError(`That is past the end. The last byte is at ${hex(fileSize() - 1)} (${(fileSize() - 1).toLocaleString('en')}).`);
    setGotoError('');
    select(o);
  }

  let worker: Worker | null = null;
  function stopSearch() {
    worker?.terminate();
    worker = null;
  }
  onCleanup(stopSearch);

  function find(e: Event) {
    e.preventDefault();
    const f = file();
    if (!f || !canSearch) return;
    let bytes: Uint8Array;
    try {
      bytes = parseNeedle(needle(), needleMode());
    } catch (err) {
      if (err instanceof NeedleError) return setSearch({ kind: 'error', message: err.message });
      throw err;
    }
    stopSearch();
    // After a hit, the next search starts one byte on, so Find next moves forward.
    const s = search();
    const from = s.kind === 'found' && s.offset === selected() ? selected() + 1 : selected();
    setSearch({ kind: 'running', fraction: 0 });
    const w = new Worker(new URL('../../core/hexview/search.worker.ts', import.meta.url), { type: 'module' });
    worker = w;
    w.onmessage = (ev: MessageEvent) => {
      if (worker !== w) return;
      const d = ev.data as
        | { type: 'progress'; fraction: number }
        | { type: 'done'; hit: { offset: number; wrapped: boolean } | null }
        | { type: 'error'; message: string };
      if (d.type === 'progress') return setSearch({ kind: 'running', fraction: d.fraction });
      stopSearch();
      if (d.type === 'error') return setSearch({ kind: 'error', message: `The search failed: ${d.message}` });
      if (!d.hit) return setSearch({ kind: 'none' });
      select(d.hit.offset, bytes.length);
      setSearch({ kind: 'found', offset: d.hit.offset, wrapped: d.hit.wrapped });
    };
    w.onerror = (ev) => {
      stopSearch();
      setSearch({ kind: 'error', message: ev.message || 'The search could not run.' });
    };
    w.postMessage({ file: f, needle: bytes, start: Math.min(from, f.size) });
  }

  function cancelSearch() {
    stopSearch();
    setSearch({ kind: 'idle' });
  }

  const inSelection = (o: number) => o >= selected() && o < selected() + selLength();
  const cellClass = (o: number) => (inSelection(o) ? 'rounded-sm bg-accent text-accent-fg' : 'text-fg hover:bg-accent-soft');

  const inspectorRows = (i: Inspected): [string, string][] => {
    const v = (x: number | string | null, need: number) => (x === null ? `needs ${need} bytes` : String(x));
    return [
      ['Binary', i.binary],
      ['Int8', String(i.int8)],
      ['UInt8', String(i.uint8)],
      ['Int16', v(i.int16, 2)],
      ['UInt16', v(i.uint16, 2)],
      ['Int32', v(i.int32, 4)],
      ['UInt32', v(i.uint32, 4)],
      ['Int64', v(i.int64, 8)],
      ['UInt64', v(i.uint64, 8)],
      ['Float32', v(i.float32, 4)],
      ['Float64', v(i.float64, 8)],
    ];
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="hex-viewer" preview={HexViewerPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="hex-file">
            Pick any file
          </label>
          <input
            id="hex-file"
            type="file"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) accept(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">
            The file is read on this device, a screenful at a time. It is not uploaded, and any size works. You can also
            paste a copied file.
          </p>
        </div>

        <Show when={readError()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {readError()}
          </p>
        </Show>

        <Show when={file()}>
          {(f) => (
            <div class="space-y-6">
              <p class="text-sm text-fg">
                <span class="font-medium">{f().name}</span> <span class="text-muted">· {size(f().size)}</span>
              </p>

              <Show when={f().size > 0} fallback={<p class="text-sm text-muted">This file is empty. It has no bytes to show.</p>}>
                <div class="flex flex-wrap items-end gap-3">
                  <form class="flex items-end gap-2" onSubmit={jump}>
                    <div>
                      <label class="mb-1 block text-sm font-medium" for="hex-goto">
                        Go to offset
                      </label>
                      <input
                        id="hex-goto"
                        value={goto()}
                        onInput={(e) => setGoto(e.currentTarget.value)}
                        placeholder="0x1000 or 4096"
                        spellcheck={false}
                        autocomplete="off"
                        aria-invalid={gotoError() ? 'true' : undefined}
                        aria-describedby={gotoError() ? 'hex-goto-error' : undefined}
                        class={`${inputClass} w-40`}
                      />
                    </div>
                    <button type="submit" class={quiet}>
                      Go
                    </button>
                  </form>
                  <div class="flex gap-2">
                    <button type="button" class={quiet} onClick={() => page(-WINDOW)} disabled={start() === 0}>
                      Previous
                    </button>
                    <button type="button" class={quiet} onClick={() => page(WINDOW)} disabled={start() >= lastStart()}>
                      Next
                    </button>
                  </div>
                </div>
                <Show when={gotoError()}>
                  <p id="hex-goto-error" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                    {gotoError()}
                  </p>
                </Show>

                <div>
                  <p class="mb-2 text-xs text-muted">
                    Bytes {hex(start())} to {hex(Math.min(start() + WINDOW, f().size) - 1)}. Click a byte, or focus the grid and use
                    the arrow keys, Page Up and Page Down.
                  </p>
                  <div
                    tabindex="0"
                    role="group"
                    aria-label={`Bytes of ${f().name}. Selected byte at offset ${hex(selected())}.`}
                    onKeyDown={onGridKey}
                    onClick={onGridClick}
                    class="overflow-x-auto rounded border border-border bg-surface p-3 font-mono text-xs leading-6 focus:outline-2 focus:outline-accent"
                  >
                    <For each={rows()}>
                      {(r) => (
                        <div class="flex whitespace-pre">
                          <span class="me-4 select-none text-muted">{r.label}</span>
                          <span class="me-4 flex">
                            <For each={r.hex}>
                              {(h, i) => (
                                <span
                                  data-off={r.offset + i()}
                                  class={`cursor-pointer px-0.5 ${i() === 8 ? 'ms-2' : ''} ${cellClass(r.offset + i())}`}
                                >
                                  {h}
                                </span>
                              )}
                            </For>
                          </span>
                          <span class="flex">
                            <For each={[...r.ascii]}>
                              {(ch, i) => (
                                <span data-off={r.offset + i()} class={`cursor-pointer ${cellClass(r.offset + i())}`}>
                                  {ch}
                                </span>
                              )}
                            </For>
                          </span>
                        </div>
                      )}
                    </For>
                  </div>
                </div>

                <section>
                  <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
                    <h2 class="m-0 text-sm font-medium">
                      Read at offset {hex(selected())} ({selected().toLocaleString('en')})
                    </h2>
                    <SegmentedControl
                      aria-label="Byte order"
                      options={[
                        { value: 'little', label: 'Little-endian' },
                        { value: 'big', label: 'Big-endian' },
                      ]}
                      value={littleEndian() ? 'little' : 'big'}
                      onChange={(v) => setLittleEndian(v === 'little')}
                    />
                  </div>
                  <Show when={inspected()}>
                    {(i) => (
                      <div class="overflow-hidden rounded border border-border">
                        <table class="w-full text-sm">
                          <tbody>
                            <For each={inspectorRows(i())}>
                              {([label, value]) => (
                                <tr class="border-b border-border last:border-0">
                                  <td class="w-32 bg-surface px-3 py-1.5 font-medium text-muted">{label}</td>
                                  <td class="break-all px-3 py-1.5 font-mono text-fg">{value}</td>
                                </tr>
                              )}
                            </For>
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Show>
                  <p class="mt-1 text-xs text-muted">
                    Each number is read from the selected byte onward. x86, ARM and most file formats are little-endian;
                    network protocols and Java class files are big-endian.
                  </p>
                </section>

                <section>
                  <h2 class="mb-2 text-sm font-medium">Search the file</h2>
                  <Show
                    when={canSearch}
                    fallback={
                      <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                        Search needs background workers, which this browser does not offer. Reading a large file without one
                        would freeze the page, so search is off here. Viewing and Go to offset still work.
                      </p>
                    }
                  >
                    <form class="space-y-3" onSubmit={find}>
                      <SegmentedControl
                        aria-label="Search for"
                        options={[
                          { value: 'text', label: 'Text' },
                          { value: 'hex', label: 'Hex bytes' },
                        ]}
                        value={needleMode()}
                        onChange={setNeedleMode}
                      />
                      <div class="flex flex-wrap items-end gap-2">
                        <div class="min-w-0 flex-1">
                          <label class="mb-1 block text-sm font-medium" for="hex-needle">
                            {needleMode() === 'hex' ? 'Bytes in hex' : 'Text (searched as UTF-8)'}
                          </label>
                          <input
                            id="hex-needle"
                            value={needle()}
                            onInput={(e) => setNeedle(e.currentTarget.value)}
                            placeholder={needleMode() === 'hex' ? '89 50 4E 47' : 'IHDR'}
                            spellcheck={false}
                            autocomplete="off"
                            class={inputClass}
                          />
                        </div>
                        <Show
                          when={search().kind === 'running'}
                          fallback={<Button type="submit">{search().kind === 'found' ? 'Find next' : 'Find'}</Button>}
                        >
                          <button type="button" class={quiet} onClick={cancelSearch}>
                            Stop
                          </button>
                        </Show>
                      </div>
                    </form>
                    <p class="mt-2 text-sm text-fg" role="status">
                      {(() => {
                        const s = search();
                        if (s.kind === 'running') return `Searching… ${Math.round(s.fraction * 100)}%`;
                        if (s.kind === 'found')
                          return `Found at ${hex(s.offset)} (${s.offset.toLocaleString('en')})${s.wrapped ? ', after going round to the start of the file' : ''}.`;
                        if (s.kind === 'none') return 'Not found anywhere in the file.';
                        if (s.kind === 'error') return s.message;
                        return '';
                      })()}
                    </p>
                    <p class="mt-1 text-xs text-muted">Search starts at the selected byte and goes round to the start once.</p>
                  </Show>
                </section>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="hex-viewer" copy={copy} />
    </main>
  );
}
