import { createEffect, createSignal, For, on, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { type TableCtx } from '../../components/TableTool';
import { ColumnChecks, Panel, TablePreview, quietButton } from '../../components/CsvKit';
import { Preview } from '../previews/csv-duplicates';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { DedupeResult } from '@core/tabular/dedupe';
import type { View } from '@core/tabular/session';
import copy from '../../catalogue/csv-duplicates/copy';

interface Found {
  removed: number;
  groups: DedupeResult['groups'];
  view: View;
}

function Finder(props: { ctx: TableCtx }) {
  const [columns, setColumns] = createSignal<number[]>([]);
  const [ignoreCase, setIgnoreCase] = createSignal(true);
  const [trim, setTrim] = createSignal(true);
  const [found, setFound] = createSignal<Found | null>(null);

  // A new file starts with every column as the key again.
  createEffect(on(() => props.ctx.opened(), () => setColumns([])));

  // Any change to the options finds the duplicates again, so the counts always match what is shown.
  createEffect(() => {
    props.ctx.opened();
    const opts = { columns: columns(), ignoreCase: ignoreCase(), trim: trim() };
    void props.ctx.run({ op: 'dedupe', opts }).then((r) => {
      if (r?.value.op === 'dedupe' && r.view) setFound({ removed: r.value.removed, groups: r.value.groups, view: r.view });
    });
  });

  const headers = () => props.ctx.opened().view.headers;
  const keyNames = () => (columns().length ? columns() : headers().map((_, i) => i)).map((c) => headers()[c]!);

  return (
    <div class="space-y-6">
      <Panel>
        <ColumnChecks
          legend="Compare by"
          hint="Tick the columns that make two rows the same, such as Email. Tick none to compare whole rows."
          headers={headers()}
          value={columns()}
          onChange={setColumns}
        />
        <div class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <label class="inline-flex items-center gap-2">
            <input type="checkbox" checked={ignoreCase()} onChange={(e) => setIgnoreCase(e.currentTarget.checked)} />
            Ignore upper and lower case
          </label>
          <label class="inline-flex items-center gap-2">
            <input type="checkbox" checked={trim()} onChange={(e) => setTrim(e.currentTarget.checked)} />
            Ignore spaces at the start and end
          </label>
        </div>
      </Panel>

      <Show when={found()}>
        {(f) => (
          <div class="space-y-4">
            <p class="m-0 text-sm text-fg" role="status">
              <Show when={f().removed > 0} fallback="No duplicates: every row is different in the columns compared.">
                {f().removed.toLocaleString('en')} duplicate {f().removed === 1 ? 'row' : 'rows'} in {f().groups.length.toLocaleString('en')}
                {f().groups.length === 200 ? '+' : ''} {f().groups.length === 1 ? 'group' : 'groups'}. The first row of each group is kept.
              </Show>
            </p>
            <Show when={f().groups.length}>
              <div class="max-h-80 overflow-auto rounded border border-border" role="region" aria-label="Duplicate groups" tabindex="0">
                <table class="min-w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      <th class="sticky top-0 whitespace-nowrap border-b border-border bg-surface px-3 py-2 text-start font-medium">Rows</th>
                      <For each={keyNames()}>
                        {(h) => <th class="sticky top-0 whitespace-nowrap border-b border-border bg-surface px-3 py-2 text-start font-medium">{h}</th>}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={f().groups}>
                      {(g) => (
                        <tr class="border-t border-border">
                          <td class="whitespace-nowrap px-3 py-1.5 tabular-nums">
                            <span class="font-medium">{g.rows[0]}</span>
                            <span class="text-muted"> kept · {g.rows.slice(1).join(', ')} removed</span>
                          </td>
                          <For each={g.values}>{(v) => <td class="max-w-64 truncate px-3 py-1.5">{v}</td>}</For>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
              <p class="m-0 text-xs text-muted">Row numbers count the header as row 1, as a spreadsheet does.</p>
              <TablePreview view={f().view} label="The table without duplicates" />
              <button type="button" class={quietButton} onClick={() => void props.ctx.downloadResult('deduplicated')}>
                Download CSV without duplicates
              </button>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}

/** Duplicate Row Finder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-duplicates', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-duplicates" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-duplicates" tool="csv-duplicates">
        {(ctx) => <Finder ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-duplicates" copy={copy} />
    </main>
  );
}
