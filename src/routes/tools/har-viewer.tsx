import { createMemo, createSignal, For, Show } from 'solid-js';
import { A } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/har-viewer';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { ErrorNote, Pills } from '../../components/ImageGeometryShell';
import { runOnce, workerOrNull } from '@core/workers/once';
import { readHar, summarise, filterRows, sortRows, type HarRow, type HarType, type HarView, type SortKey, type NameValue, type Body } from '@core/har/view';
import { pathFor } from '../../i18n/routes';
import copy from '../../catalogue/har-viewer/copy';

/**
 * HAR Viewer (English only; see src/catalogue).
 *
 * A browser's network export, read in a worker and shown as a table that
 * answers what failed, what was slow and what was big, with a waterfall and
 * each request's headers, timings and bodies. It reads; it changes nothing,
 * and it points to the sanitizer before the file is shared.
 */

const TYPES: ReadonlyArray<{ value: HarType | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'doc', label: 'Pages' },
  { value: 'fetch', label: 'Fetch / XHR' },
  { value: 'js', label: 'JS' },
  { value: 'css', label: 'CSS' },
  { value: 'img', label: 'Images' },
  { value: 'font', label: 'Fonts' },
  { value: 'media', label: 'Media' },
  { value: 'other', label: 'Other' },
];
const SORTS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'start', label: 'In order' },
  { value: 'time', label: 'Slowest first' },
  { value: 'size', label: 'Largest first' },
  { value: 'status', label: 'Errors first' },
];
const PHASES: ReadonlyArray<{ key: keyof HarRow['timings']; label: string }> = [
  { key: 'blocked', label: 'Queued' },
  { key: 'dns', label: 'DNS lookup' },
  { key: 'connect', label: 'Connecting' },
  { key: 'ssl', label: 'TLS' },
  { key: 'send', label: 'Sending' },
  { key: 'wait', label: 'Waiting for the server' },
  { key: 'receive', label: 'Downloading' },
];

/** Rows drawn at once. A HAR of a busy page is thousands of requests; past this the table is paged. */
const PAGE = 300;

const bytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);
const ms = (n: number) => (n < 1000 ? `${Math.round(n)} ms` : `${(n / 1000).toFixed(2)} s`);

function Pairs(props: { title: string; items: NameValue[] }) {
  return (
    <Show when={props.items.length > 0}>
      <details class="rounded border border-border" open>
        <summary class="cursor-pointer px-3 py-2 text-sm font-medium">
          {props.title} ({props.items.length})
        </summary>
        <dl class="m-0 grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-x-3 gap-y-1 px-3 pb-3 font-mono text-xs">
          <For each={props.items}>
            {(h) => (
              <>
                <dt class="break-words text-muted">{h.name}</dt>
                <dd class="m-0 break-all text-fg">{h.value}</dd>
              </>
            )}
          </For>
        </dl>
      </details>
    </Show>
  );
}

function BodyView(props: { title: string; body: Body | null; mime?: string }) {
  const pretty = () => {
    const b = props.body;
    if (!b || b.binary || b.cut) return b?.text ?? '';
    try {
      return JSON.stringify(JSON.parse(b.text), null, 2);
    } catch {
      return b.text;
    }
  };
  return (
    <Show when={props.body}>
      {(b) => (
        <details class="rounded border border-border">
          <summary class="cursor-pointer px-3 py-2 text-sm font-medium">{props.title}</summary>
          <div class="px-3 pb-3">
            <Show when={!b().binary} fallback={<p class="m-0 text-xs text-muted">Binary content ({props.mime || 'unknown type'}), not shown.</p>}>
              <Show when={b().text} fallback={<p class="m-0 text-xs text-muted">Empty.</p>}>
                <pre class="m-0 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded bg-bg p-2 font-mono text-xs text-fg">{pretty()}</pre>
              </Show>
              <Show when={b().cut}>
                <p class="mb-0 mt-1 text-xs text-muted">Showing the first 64 KB. The rest is still in your file.</p>
              </Show>
            </Show>
          </div>
        </details>
      )}
    </Show>
  );
}

function Detail(props: { row: HarRow }) {
  const r = () => props.row;
  const phases = () => PHASES.filter((p) => r().timings[p.key] > 0);
  const total = () => phases().reduce((n, p) => n + r().timings[p.key], 0) || 1;
  return (
    <section class="space-y-3" aria-label="Request details">
      <p class="m-0 break-all font-mono text-sm text-fg">
        <span class="font-bold">{r().method}</span> {r().url}
      </p>
      <p class="m-0 text-sm text-muted">
        {r().status === 0 ? 'No response (blocked, cancelled or offline)' : `${r().status} ${r().statusText}`.trim()}
        {r().httpVersion ? ` · ${r().httpVersion}` : ''}
        {r().serverIp ? ` · ${r().serverIp}` : ''} · {bytes(r().size)} · {ms(r().time)}
      </p>
      <Show when={phases().length > 0}>
        <div>
          <p class="mb-1 text-sm font-medium">Where the time went</p>
          <ul class="m-0 list-none space-y-1 p-0 text-xs">
            <For each={phases()}>
              {(p) => (
                <li class="grid grid-cols-[9rem_minmax(0,1fr)_4.5rem] items-center gap-2">
                  <span class="text-muted">{p.label}</span>
                  <span class="h-2 rounded bg-surface">
                    <span class="block h-2 rounded bg-accent" style={{ width: `${Math.max(1, (r().timings[p.key] / total()) * 100)}%` }} />
                  </span>
                  <span class="text-end font-mono text-fg">{ms(r().timings[p.key])}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
      <Pairs title="Query string" items={r().request.query} />
      <Pairs title="Request headers" items={r().request.headers} />
      <BodyView title="Request body" body={r().request.body} />
      <Pairs title="Response headers" items={r().response.headers} />
      <BodyView title="Response body" body={r().response.body} mime={r().mime} />
    </section>
  );
}

export default function Tool() {
  useSeo('har-viewer', copy);

  const [view, setView] = createSignal<HarView | null>(null);
  const [fileName, setFileName] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [text, setText] = createSignal('');
  const [type, setType] = createSignal<HarType | 'all'>('all');
  const [failedOnly, setFailedOnly] = createSignal(false);
  const [sort, setSort] = createSignal<SortKey>('start');
  const [shown, setShown] = createSignal(PAGE);
  const [selected, setSelected] = createSignal<number | null>(null);

  async function open(file: File) {
    setBusy(true);
    setError('');
    setView(null);
    setSelected(null);
    setFileName(file.name);
    try {
      const make = workerOrNull(() => new Worker(new URL('../../core/har/view.worker.ts', import.meta.url), { type: 'module' }));
      setView(await runOnce<Blob, HarView>(make, file, { fallback: async (f) => readHar(await f.text()) }));
      setShown(PAGE);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(/memory|allocation|Invalid string length/i.test(msg) ? 'This HAR is too big for this browser’s memory. Record a shorter session, or filter the Network tab before you export.' : msg || 'The file could not be read.');
    } finally {
      setBusy(false);
    }
  }

  usePasteFiles(anyFile, (files) => void open(files[0]!));

  const summary = createMemo(() => (view() ? summarise(view()!.rows) : null));
  const rows = createMemo(() => sortRows(filterRows(view()?.rows ?? [], { text: text(), type: type(), failedOnly: failedOnly() }), sort()));
  const span = () => Math.max(1, summary()?.span ?? 1);
  const current = () => {
    const i = selected();
    return i === null ? null : (view()?.rows[i] ?? null);
  };

  return (
    <main
      class="mx-auto max-w-6xl px-6 py-12"
      onDragOver={(e) => {
        if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        if (!f) return;
        e.preventDefault();
        void open(f);
      }}
    >
      <div class="max-w-2xl">
        <ToolHero title={copy.heroTitle} tool="har-viewer" preview={Preview}>
          {copy.heroNote}
        </ToolHero>
      </div>

      <div class="mt-8 space-y-6">
        <div class="max-w-2xl">
          <label class="mb-2 block text-sm font-medium" for="har-viewer-file">
            HAR file
          </label>
          <input
            id="har-viewer-file"
            type="file"
            accept=".har,application/json"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (f) void open(f);
            }}
            class="block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">Or drop or paste the file anywhere on this page. It is read here and never uploaded.</p>
        </div>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Reading {fileName()}…</p>
        </Show>
        <Show when={error()}>
          <div class="max-w-2xl">
            <ErrorNote>{error()}</ErrorNote>
          </div>
        </Show>

        <Show when={view() && summary()}>
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
            {summary()!.requests.toLocaleString('en')} requests to {summary()!.hosts} {summary()!.hosts === 1 ? 'host' : 'hosts'}, {bytes(summary()!.bytes)}, {ms(summary()!.span)} from the first request to the last.{' '}
            <Show when={summary()!.failed > 0} fallback="None failed.">
              <button type="button" class="cursor-pointer border-0 bg-transparent p-0 text-sm font-medium text-danger underline" onClick={() => setFailedOnly(true)}>
                {summary()!.failed} failed
              </button>
              .
            </Show>
          </p>
          <Show when={view()!.secrets > 0}>
            <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">
              This file holds {view()!.secrets} cookie or credential {view()!.secrets === 1 ? 'header' : 'headers'}. Anyone you send it to could use them to act as you.{' '}
              <A href={pathFor('har-sanitizer', 'en')} class="text-accent underline">
                Clean it with the HAR Sanitizer
              </A>{' '}
              before you share it.
            </p>
          </Show>

          <div class="flex flex-wrap items-end gap-4">
            <div class="min-w-56 flex-1">
              <label class="mb-2 block text-sm font-medium" for="har-viewer-filter">
                Filter
              </label>
              <input
                id="har-viewer-filter"
                type="search"
                value={text()}
                placeholder="Part of a URL, a status like 404, or a method"
                onInput={(e) => {
                  setText(e.currentTarget.value);
                  setShown(PAGE);
                }}
                class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
              />
            </div>
            <label class="flex min-h-11 items-center gap-2 text-sm text-fg">
              <input type="checkbox" checked={failedOnly()} onChange={(e) => setFailedOnly(e.currentTarget.checked)} class="h-5 w-5 accent-[var(--zen-color-primary)]" />
              Only failed
            </label>
          </div>
          <Pills label="Type" options={TYPES} value={type()} onChange={(v) => { setType(v); setShown(PAGE); }} />
          <Pills label="Sort" options={SORTS} value={sort()} onChange={setSort} />

          <div class="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
            <div class="min-w-0 overflow-x-auto rounded border border-border">
              <table class="w-full border-collapse text-xs">
                <caption class="sr-only">Requests in {fileName()}</caption>
                <thead class="bg-surface text-start text-muted">
                  <tr>
                    <th scope="col" class="w-14 px-2 py-2 text-start font-medium">Status</th>
                    <th scope="col" class="px-2 py-2 text-start font-medium">Request</th>
                    <th scope="col" class="w-20 px-2 py-2 text-end font-medium">Size</th>
                    <th scope="col" class="w-20 px-2 py-2 text-end font-medium">Time</th>
                    <th scope="col" class="w-32 px-2 py-2 text-start font-medium">Waterfall</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={rows().slice(0, shown())}>
                    {(r) => (
                      <tr class={`border-t border-border ${selected() === r.index ? 'bg-accent-soft' : ''}`}>
                        <td class={`px-2 py-1.5 font-mono ${r.failed ? 'font-bold text-danger' : 'text-fg'}`}>{r.status || 'failed'}</td>
                        <td class="max-w-0 px-2 py-1.5">
                          <button
                            type="button"
                            aria-pressed={selected() === r.index}
                            onClick={() => setSelected(r.index)}
                            class="block w-full cursor-pointer truncate border-0 bg-transparent p-0 text-start font-mono text-xs text-fg"
                            title={r.url}
                          >
                            <span class="text-muted">{r.method}</span> {r.path}
                            <span class="text-muted"> · {r.host}</span>
                          </button>
                        </td>
                        <td class="whitespace-nowrap px-2 py-1.5 text-end font-mono text-fg">{bytes(r.size)}</td>
                        <td class="whitespace-nowrap px-2 py-1.5 text-end font-mono text-fg">{ms(r.time)}</td>
                        <td class="px-2 py-1.5" aria-hidden="true">
                          <span class="relative block h-2 rounded bg-surface">
                            <span
                              class={`absolute top-0 block h-2 rounded ${r.failed ? 'bg-danger' : 'bg-accent'}`}
                              style={{ left: `${(r.offset / span()) * 100}%`, width: `${Math.max(0.8, (r.time / span()) * 100)}%` }}
                            />
                          </span>
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
              <Show when={rows().length === 0}>
                <p class="m-0 p-3 text-sm text-muted">No requests match.</p>
              </Show>
              <Show when={rows().length > shown()}>
                <div class="border-t border-border p-2">
                  <button type="button" onClick={() => setShown(shown() + PAGE)} class="min-h-9 cursor-pointer rounded border border-border bg-surface px-3 text-sm text-fg">
                    Show {Math.min(PAGE, rows().length - shown())} more of {rows().length.toLocaleString('en')}
                  </button>
                </div>
              </Show>
            </div>
            <div class="min-w-0 lg:sticky lg:top-4 lg:self-start">
              <Show when={current()} fallback={<p class="m-0 text-sm text-muted">Choose a request to see its headers, timings and body.</p>}>
                {(r) => <Detail row={r()} />}
              </Show>
            </div>
          </div>
        </Show>
      </div>

      <div class="max-w-2xl">
        <ToolContent route="har-viewer" copy={copy} />
      </div>
    </main>
  );
}
