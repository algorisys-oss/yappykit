import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/json-viewer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { JsonNumber, JsonObject, parseJson, type JsonValue } from '@core/json/parse';
import { formatPath, jsonPointer, type PathPart } from '@core/json/path';
import { printJson } from '@core/json/print';
import copy from '../../catalogue/json-viewer/copy';

/**
 * A folding tree over the parsed document. Only open branches are drawn, and
 * a branch draws its children a page at a time, so a 2 MB file with a
 * 100,000-item array opens as fast as a small one.
 */

const PAGE = 500;
const MAX_HITS = 200;
const MAX_SCALAR_CHARS = 120;

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';
const quiet =
  'inline-flex items-center rounded border border-border bg-transparent px-3 py-1 text-xs font-medium text-fg transition hover:border-accent';

type Parsed = { ok: true; value: JsonValue } | { ok: false; error: string };

const isBranch = (v: JsonValue): v is JsonValue[] | JsonObject => Array.isArray(v) || v instanceof JsonObject;

function children(v: JsonValue[] | JsonObject): [PathPart, JsonValue][] {
  return Array.isArray(v) ? v.map((x, i) => [i, x]) : v.entries;
}

function scalarText(v: JsonValue): string {
  if (v instanceof JsonNumber) return v.raw;
  const s = JSON.stringify(v);
  return s.length > MAX_SCALAR_CHARS ? `${s.slice(0, MAX_SCALAR_CHARS)}…"` : s;
}

function summaryText(v: JsonValue[] | JsonObject): string {
  const n = Array.isArray(v) ? v.length : v.entries.length;
  return Array.isArray(v) ? `[${n.toLocaleString('en')} ${n === 1 ? 'item' : 'items'}]` : `{${n.toLocaleString('en')} ${n === 1 ? 'key' : 'keys'}}`;
}

function scalarTone(v: JsonValue): string {
  if (typeof v === 'string') return 'text-accent';
  return 'text-fg';
}

/** Paths of keys and plain values containing the query, in document order, up to MAX_HITS. */
function search(root: JsonValue, query: string): { hits: { path: PathPart[]; value: JsonValue }[]; more: boolean } {
  const q = query.toLowerCase();
  const hits: { path: PathPart[]; value: JsonValue }[] = [];
  let more = false;
  const path: PathPart[] = [];
  const walk = (v: JsonValue): void => {
    if (more) return;
    if (isBranch(v)) {
      for (const [k, child] of children(v)) {
        path.push(k);
        if (typeof k === 'string' && k.toLowerCase().includes(q)) {
          if (hits.length === MAX_HITS) return void (more = true);
          hits.push({ path: [...path], value: child });
        } else if (!isBranch(child)) {
          const text = child instanceof JsonNumber ? child.raw : String(child);
          if (text.toLowerCase().includes(q)) {
            if (hits.length === MAX_HITS) return void (more = true);
            hits.push({ path: [...path], value: child });
          }
        }
        walk(child);
        path.pop();
        if (more) return;
      }
    }
  };
  walk(root);
  return { hits, more };
}

/** JSON Viewer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-viewer', copy);
  const [text, setText] = createSignal('');
  const [query, setQuery] = createSignal('');
  // Open branches, keyed by their JSON Pointer ('' is the root).
  const [open, setOpen] = createSignal(new Set<string>(['']));
  // How many children each open branch draws, past the first page.
  const [shown, setShown] = createSignal(new Map<string, number>());
  const [selected, setSelected] = createSignal<PathPart[] | null>(null);
  const [copied, setCopied] = createSignal('');

  const parsed = createMemo((): Parsed | null => {
    if (text().trim() === '') return null;
    try {
      return { ok: true, value: parseJson(text()) };
    } catch (err) {
      return { ok: false, error: err instanceof Error && err.message ? err.message : 'This is not valid JSON.' };
    }
  });

  const root = () => {
    const p = parsed();
    return p?.ok ? p.value : null;
  };

  const results = createMemo(() => {
    const r = root();
    return r !== null && query().trim() !== '' ? search(r, query().trim()) : null;
  });

  function toggle(key: string) {
    const next = new Set(open());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setOpen(next);
  }

  function setAll(expand: boolean) {
    const r = root();
    if (r === null) return;
    if (!expand) return setOpen(new Set(['']));
    // Opens every branch the page would draw anyway: the first page of each.
    const next = new Set<string>();
    const path: PathPart[] = [];
    let budget = 5000;
    const walk = (v: JsonValue) => {
      if (!isBranch(v) || budget-- <= 0) return;
      next.add(jsonPointer(path));
      for (const [k, child] of children(v).slice(0, PAGE)) {
        path.push(k);
        walk(child);
        path.pop();
      }
    };
    walk(r);
    setOpen(next);
  }

  /** Selects a value and opens every branch above it, so it shows in the tree. */
  function reveal(path: PathPart[]) {
    const next = new Set(open());
    for (let i = 0; i <= path.length - 1; i++) next.add(jsonPointer(path.slice(0, i)));
    setOpen(next);
    setSelected(path);
  }

  function valueAt(path: PathPart[]): JsonValue | undefined {
    let v: JsonValue | undefined = root() ?? undefined;
    for (const p of path) {
      if (Array.isArray(v) && typeof p === 'number') v = v[p];
      else if (v instanceof JsonObject) v = v.entries.find(([k]) => k === p)?.[1];
      else return undefined;
    }
    return v;
  }

  async function copyOut(what: 'path' | 'pointer' | 'value') {
    const path = selected();
    if (!path) return;
    const v = valueAt(path);
    const out = what === 'path' ? formatPath(path) : what === 'pointer' ? jsonPointer(path) || '(the whole document)' : v === undefined ? '' : printJson(v);
    await navigator.clipboard.writeText(out);
    setCopied(what);
    setTimeout(() => setCopied(''), 1500);
  }

  const isSelected = (path: PathPart[]) => {
    const s = selected();
    return s !== null && s.length === path.length && s.every((p, i) => p === path[i]);
  };

  function Node(props: { name: PathPart | null; value: JsonValue; path: PathPart[] }) {
    const key = jsonPointer(props.path);
    const branch = () => isBranch(props.value);
    const label = () =>
      props.name === null ? '$' : typeof props.name === 'number' ? String(props.name) : JSON.stringify(props.name);
    const count = () => shown().get(key) ?? PAGE;
    const kids = () => (branch() ? children(props.value as JsonValue[] | JsonObject) : []);

    return (
      <li>
        <div class={`flex items-baseline gap-1 rounded px-1 ${isSelected(props.path) ? 'bg-accent-soft' : ''}`}>
          <Show when={branch()} fallback={<span class="inline-block w-5" aria-hidden="true" />}>
            <button
              type="button"
              class="inline-flex w-5 cursor-pointer justify-center text-muted"
              aria-expanded={open().has(key)}
              aria-label={`${open().has(key) ? 'Fold' : 'Unfold'} ${label()}`}
              onClick={() => toggle(key)}
            >
              {open().has(key) ? '▾' : '▸'}
            </button>
          </Show>
          <button type="button" class="cursor-pointer text-left text-fg hover:underline" onClick={() => setSelected(props.path)}>
            {label()}
          </button>
          <span class="text-muted">:</span>
          <Show
            when={branch()}
            fallback={<span class={`break-all ${scalarTone(props.value)}`}>{scalarText(props.value)}</span>}
          >
            <span class="text-muted">{summaryText(props.value as JsonValue[] | JsonObject)}</span>
          </Show>
        </div>
        <Show when={branch() && open().has(key)}>
          <ul class="m-0 ms-4 list-none border-s border-border ps-2">
            <For each={kids().slice(0, count())}>
              {([k, v]) => <Node name={k} value={v} path={[...props.path, k]} />}
            </For>
            <Show when={kids().length > count()}>
              <li class="py-1">
                <button
                  type="button"
                  class={quiet}
                  onClick={() => setShown(new Map(shown()).set(key, count() + PAGE))}
                >
                  Show {Math.min(PAGE, kids().length - count()).toLocaleString('en')} more of {(kids().length - count()).toLocaleString('en')}
                </button>
              </li>
            </Show>
          </ul>
        </Show>
      </li>
    );
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-viewer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for="json-viewer-input">
            Your JSON
          </label>
          <textarea
            id="json-viewer-input"
            value={text()}
            onInput={(e) => {
              setText(e.currentTarget.value);
              // Paths of the old document mean nothing in the new one.
              setOpen(new Set(['']));
              setShown(new Map());
              setSelected(null);
            }}
            placeholder={'{"user": {"name": "Ann", "roles": ["admin", "dev"]}}'}
            spellcheck={false}
            aria-invalid={parsed()?.ok === false ? 'true' : undefined}
            class={`box-border h-40 w-full rounded border bg-surface p-3 font-mono text-sm text-fg ${parsed()?.ok === false ? 'border-danger' : 'border-border'}`}
          />
          <Show when={parsed()?.ok === false && parsed()}>
            {(p) => (
              <p class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {(p() as { error: string }).error}
              </p>
            )}
          </Show>
        </div>

        <Show when={root() !== null}>
          <div class="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label class="mb-1 block text-sm font-medium" for="json-viewer-search">
                Search keys and values
              </label>
              <input
                id="json-viewer-search"
                type="search"
                value={query()}
                onInput={(e) => setQuery(e.currentTarget.value)}
                spellcheck={false}
                class={inputClass}
              />
            </div>
            <div class="flex gap-2">
              <button type="button" class={quiet} onClick={() => setAll(true)}>
                Unfold all
              </button>
              <button type="button" class={quiet} onClick={() => setAll(false)}>
                Fold all
              </button>
            </div>
          </div>

          <Show when={results()}>
            {(r) => (
              <section aria-live="polite">
                <h2 class="mb-2 text-sm font-bold">
                  {r().hits.length === 0
                    ? 'Nothing matches.'
                    : r().more
                      ? `The first ${MAX_HITS} matches`
                      : `${r().hits.length} ${r().hits.length === 1 ? 'match' : 'matches'}`}
                </h2>
                <Show when={r().hits.length > 0}>
                  <ul class="max-h-48 overflow-auto rounded border border-border bg-bg p-2 font-mono text-xs">
                    <For each={r().hits}>
                      {(h) => (
                        <li>
                          <button type="button" class="cursor-pointer text-left text-fg hover:underline" onClick={() => reveal(h.path)}>
                            {formatPath(h.path)}
                          </button>
                        </li>
                      )}
                    </For>
                  </ul>
                  <p class="mt-1 text-xs text-muted">Pick one to open its place in the tree.</p>
                </Show>
              </section>
            )}
          </Show>

          <Show when={selected()}>
            {(path) => (
              <div class="rounded border border-border bg-surface p-3">
                <p class="break-all font-mono text-sm text-fg">{formatPath(path())}</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <Button onClick={() => void copyOut('path')}>{copied() === 'path' ? 'Copied' : 'Copy JSONPath'}</Button>
                  <button type="button" class={quiet} onClick={() => void copyOut('pointer')}>
                    {copied() === 'pointer' ? 'Copied' : 'Copy JSON Pointer'}
                  </button>
                  <button type="button" class={quiet} onClick={() => void copyOut('value')}>
                    {copied() === 'value' ? 'Copied' : 'Copy value'}
                  </button>
                </div>
              </div>
            )}
          </Show>

          <div class="max-h-[40rem] overflow-auto rounded border border-border bg-bg p-2 font-mono text-sm">
            <ul class="m-0 list-none p-0">
              <Node name={null} value={root()!} path={[]} />
            </ul>
          </div>
        </Show>
      </div>

      <ToolContent route="json-viewer" copy={copy} />
    </main>
  );
}
