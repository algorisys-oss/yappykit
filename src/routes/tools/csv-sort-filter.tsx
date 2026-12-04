import { createEffect, createSignal, For, Index, on, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { type TableCtx } from '../../components/TableTool';
import { Panel, TablePreview, quietButton, selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-sort-filter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { FILTER_OPS, type Condition, type FilterOp, type SortKey } from '@core/tabular/sort-filter';
import type { View } from '@core/tabular/session';
import copy from '../../catalogue/csv-sort-filter/copy';

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';
const removeButton =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-bg text-sm text-muted hover:border-accent hover:text-fg';
const needsValue = (op: FilterOp) => FILTER_OPS.find((o) => o.value === op)!.needsValue;

/** Typing in a filter waits this long before the table is filtered again, so a large file is not re-run per key. */
const SETTLE_MS = 250;

function SortFilter(props: { ctx: TableCtx }) {
  const [sort, setSort] = createSignal<SortKey[]>([]);
  const [filters, setFilters] = createSignal<Condition[]>([]);
  const [match, setMatch] = createSignal<'all' | 'any'>('all');
  const [out, setOut] = createSignal<{ kept: number; total: number; view: View } | null>(null);

  createEffect(
    on(
      () => props.ctx.opened(),
      () => {
        setSort([]);
        setFilters([]);
      },
    ),
  );

  createEffect(() => {
    props.ctx.opened();
    const job = { op: 'sort-filter' as const, sort: sort(), filters: filters(), match: match() };
    const t = setTimeout(() => {
      void props.ctx.run(job).then((r) => {
        if (r?.value.op === 'sort-filter' && r.view) setOut({ kept: r.value.kept, total: r.value.total, view: r.view });
      });
    }, SETTLE_MS);
    onCleanup(() => clearTimeout(t));
  });

  const headers = () => props.ctx.opened().view.headers;
  const columnOptions = () => <For each={headers()}>{(h, i) => <option value={String(i())}>{h}</option>}</For>;
  const patchSort = (i: number, p: Partial<SortKey>) => setSort(sort().map((k, j) => (j === i ? { ...k, ...p } : k)));
  const patchFilter = (i: number, p: Partial<Condition>) => setFilters(filters().map((c, j) => (j === i ? { ...c, ...p } : c)));

  return (
    <div class="space-y-6">
      <Panel>
        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-medium">Sort by</legend>
          <div class="space-y-2">
            <Index each={sort()}>
              {(k, i) => (
                <div class="flex flex-wrap items-center gap-2">
                  <span class="w-12 text-xs text-muted">{i === 0 ? 'First' : 'Then'}</span>
                  <select
                    class={`${selectClass} min-w-0 flex-1`}
                    aria-label={`Sort column ${i + 1}`}
                    value={String(k().column)}
                    onChange={(e) => patchSort(i, { column: Number(e.currentTarget.value) })}
                  >
                    {columnOptions()}
                  </select>
                  <select
                    class={`${selectClass} w-auto`}
                    aria-label={`Sort order ${i + 1}`}
                    value={k().desc ? 'desc' : 'asc'}
                    onChange={(e) => patchSort(i, { desc: e.currentTarget.value === 'desc' })}
                  >
                    <option value="asc">A to Z, smallest first</option>
                    <option value="desc">Z to A, largest first</option>
                  </select>
                  <button type="button" class={removeButton} aria-label={`Remove sort ${i + 1}`} onClick={() => setSort(sort().filter((_, j) => j !== i))}>
                    ✕
                  </button>
                </div>
              )}
            </Index>
          </div>
          <button type="button" class={`${quietButton} mt-2`} onClick={() => setSort([...sort(), { column: 0, desc: false }])}>
            {sort().length ? 'Add another sort' : 'Add a sort'}
          </button>
          <p class="mb-0 mt-2 text-xs text-muted">Numbers sort as numbers, ISO dates in date order, text ignoring case with item 2 before item 10. Blanks go last.</p>
        </fieldset>

        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-medium">Keep rows where</legend>
          <Show when={filters().length > 1}>
            <div class="mb-2 flex gap-4 text-sm">
              <label class="inline-flex items-center gap-2">
                <input type="radio" name="filter-match" checked={match() === 'all'} onChange={() => setMatch('all')} />
                all of these are true
              </label>
              <label class="inline-flex items-center gap-2">
                <input type="radio" name="filter-match" checked={match() === 'any'} onChange={() => setMatch('any')} />
                any of these is true
              </label>
            </div>
          </Show>
          <div class="space-y-2">
            <Index each={filters()}>
              {(c, i) => (
                <div class="flex flex-wrap items-center gap-2">
                  <select
                    class={`${selectClass} min-w-0 flex-1`}
                    aria-label={`Filter column ${i + 1}`}
                    value={String(c().column)}
                    onChange={(e) => patchFilter(i, { column: Number(e.currentTarget.value) })}
                  >
                    {columnOptions()}
                  </select>
                  <select
                    class={`${selectClass} w-auto`}
                    aria-label={`Filter condition ${i + 1}`}
                    value={c().op}
                    onChange={(e) => patchFilter(i, { op: e.currentTarget.value as FilterOp })}
                  >
                    <For each={FILTER_OPS}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                  </select>
                  <Show when={needsValue(c().op)}>
                    <input
                      class={`${inputClass} min-w-0 flex-1`}
                      aria-label={`Filter value ${i + 1}`}
                      value={c().value}
                      onInput={(e) => patchFilter(i, { value: e.currentTarget.value })}
                    />
                  </Show>
                  <button type="button" class={removeButton} aria-label={`Remove filter ${i + 1}`} onClick={() => setFilters(filters().filter((_, j) => j !== i))}>
                    ✕
                  </button>
                </div>
              )}
            </Index>
          </div>
          <button type="button" class={`${quietButton} mt-2`} onClick={() => setFilters([...filters(), { column: 0, op: 'contains', value: '' }])}>
            {filters().length ? 'Add another filter' : 'Add a filter'}
          </button>
          <p class="mb-0 mt-2 text-xs text-muted">Text matches ignore case. More than and less than compare numbers with numbers and dates with dates; text never counts as more than a number.</p>
        </fieldset>
      </Panel>

      <Show when={out()}>
        {(o) => (
          <div class="space-y-4">
            <p class="m-0 text-sm text-fg" role="status">
              {o().kept === o().total
                ? `All ${o().total.toLocaleString('en')} rows kept.`
                : `${o().kept.toLocaleString('en')} of ${o().total.toLocaleString('en')} rows match.`}
            </p>
            <TablePreview view={o().view} label="The sorted and filtered table" />
            <button type="button" class={quietButton} disabled={o().kept === 0} onClick={() => void props.ctx.downloadResult(filters().length ? 'filtered' : 'sorted')}>
              Download CSV
            </button>
          </div>
        )}
      </Show>
    </div>
  );
}

/** Sort & Filter Data (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-sort-filter', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-sort-filter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-sort-filter" tool="csv-sort-filter">
        {(ctx) => <SortFilter ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-sort-filter" copy={copy} />
    </main>
  );
}
