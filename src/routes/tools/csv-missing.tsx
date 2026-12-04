import { createEffect, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { primaryButton, type TableCtx } from '../../components/TableTool';
import { ColumnChecks, Panel, Stats, TablePreview, quietButton } from '../../components/CsvKit';
import { Preview } from '../previews/csv-missing';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { MissingAction, MissingReport } from '@core/tabular/missing';
import type { View } from '@core/tabular/session';
import copy from '../../catalogue/csv-missing/copy';

type Fix = 'drop' | 'value' | 'above';

function Report(props: { ctx: TableCtx }) {
  const [report, setReport] = createSignal<MissingReport | null>(null);
  const [fix, setFix] = createSignal<Fix>('drop');
  const [columns, setColumns] = createSignal<number[]>([]);
  const [value, setValue] = createSignal('');
  const [result, setResult] = createSignal<{ changed: number; view: View; fix: Fix } | null>(null);

  createEffect(() => {
    props.ctx.opened();
    setReport(null);
    setResult(null);
    setColumns([]);
    void props.ctx.run({ op: 'missing' }).then((r) => {
      if (r?.value.op === 'missing') setReport(r.value.report);
    });
  });

  const headers = () => props.ctx.opened().view.headers;
  const rows = () => props.ctx.opened().view.rowCount;

  async function apply() {
    const f = fix();
    const action: MissingAction =
      f === 'drop' ? { kind: 'drop', columns: columns() } : { kind: 'fill', columns: columns(), with: f, value: value() };
    const r = await props.ctx.run({ op: 'fix-missing', action });
    if (r?.value.op === 'fix-missing' && r.view) setResult({ changed: r.value.changed, view: r.view, fix: f });
  }

  return (
    <Show when={report()} fallback={<p class="text-sm text-muted" role="status">Counting the blanks…</p>}>
      {(rep) => (
        <div class="space-y-6">
          <Stats
            items={[
              ['Blank cells', rep().cells],
              ['Rows with a blank', rep().rowsWithBlanks],
              ['Complete rows', rep().completeRows],
              ['Entirely empty rows', rep().emptyRows],
            ]}
          />
          <Show when={rep().cells > 0} fallback={<p class="rounded border border-border bg-surface p-3 text-sm text-fg">No blanks: every cell in this table has a value.</p>}>
            <table class="w-full border-collapse text-sm">
              <caption class="sr-only">Blank cells per column</caption>
              <thead>
                <tr class="text-start text-muted">
                  <th class="py-1 text-start font-medium">Column</th>
                  <th class="w-24 py-1 text-end font-medium">Blank</th>
                  <th class="w-2/5 py-1 ps-3 text-start font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                <For each={rep().columns}>
                  {(c) => (
                    <tr class="border-t border-border">
                      <td class="max-w-0 truncate py-1.5 pe-2" title={c.name}>
                        {c.name}
                      </td>
                      <td class="py-1.5 text-end tabular-nums">{c.empty.toLocaleString('en')}</td>
                      <td class="py-1.5 ps-3">
                        <div class="h-2 rounded bg-surface" aria-hidden="true">
                          <div class="h-2 rounded bg-accent" style={{ width: `${rows() ? (c.empty / rows()) * 100 : 0}%` }} />
                        </div>
                        <span class="sr-only">{rows() ? Math.round((c.empty / rows()) * 100) : 0}%</span>
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
            <details class="text-sm">
              <summary class="cursor-pointer font-medium">Where the blanks are</summary>
              <ul class="mb-0 mt-2 max-h-60 list-none space-y-1 overflow-auto p-0 text-muted">
                <For each={rep().examples}>
                  {(e) => (
                    <li>
                      Row {e.row}: <span class="text-fg">{e.blank.map((c) => headers()[c]).join(', ')}</span>
                    </li>
                  )}
                </For>
              </ul>
              <Show when={rep().rowsWithBlanks > rep().examples.length}>
                <p class="mb-0 mt-2 text-xs text-muted">The first {rep().examples.length} rows are listed. Row numbers count the header as row 1, as a spreadsheet does.</p>
              </Show>
            </details>

            <Panel>
              <fieldset class="m-0 border-0 p-0">
                <legend class="mb-2 p-0 text-sm font-medium">What to do with them</legend>
                <div class="space-y-2 text-sm">
                  <label class="flex items-center gap-2">
                    <input type="radio" name="missing-fix" checked={fix() === 'drop'} onChange={() => setFix('drop')} />
                    Drop the rows that have a blank
                  </label>
                  <label class="flex items-center gap-2">
                    <input type="radio" name="missing-fix" checked={fix() === 'value'} onChange={() => setFix('value')} />
                    Fill the blanks with a value
                  </label>
                  <label class="flex items-center gap-2">
                    <input type="radio" name="missing-fix" checked={fix() === 'above'} onChange={() => setFix('above')} />
                    Fill each blank with the value above it
                  </label>
                </div>
              </fieldset>
              <Show when={fix() === 'value'}>
                <div>
                  <label class="mb-1 block text-sm font-medium" for="missing-value">
                    Fill with
                  </label>
                  <input
                    id="missing-value"
                    value={value()}
                    onInput={(e) => setValue(e.currentTarget.value)}
                    placeholder="0, Unknown or N/A"
                    class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                  />
                </div>
              </Show>
              <ColumnChecks
                legend="Columns"
                hint={fix() === 'drop' ? 'A row is dropped when any ticked column is blank. Tick none to look at every column.' : 'Only ticked columns are filled. Tick none to fill every column.'}
                headers={headers()}
                value={columns()}
                onChange={setColumns}
              />
              <button type="button" class={primaryButton} disabled={props.ctx.busy() || (fix() === 'value' && value() === '')} onClick={() => void apply()}>
                {fix() === 'drop' ? 'Drop rows' : 'Fill blanks'}
              </button>
            </Panel>

            <Show when={result()}>
              {(r) => (
                <div class="space-y-3">
                  <p class="m-0 text-sm text-fg" role="status">
                    {r().fix === 'drop'
                      ? `${r().changed.toLocaleString('en')} ${r().changed === 1 ? 'row was' : 'rows were'} dropped.`
                      : `${r().changed.toLocaleString('en')} ${r().changed === 1 ? 'cell was' : 'cells were'} filled.`}
                  </p>
                  <TablePreview view={r().view} label="The table after the fix" blanks />
                  <button type="button" class={quietButton} onClick={() => void props.ctx.downloadResult(r().fix === 'drop' ? 'complete' : 'filled')}>
                    Download CSV
                  </button>
                </div>
              )}
            </Show>
          </Show>
        </div>
      )}
    </Show>
  );
}

/** Missing Value Analyzer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-missing', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-missing" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-missing" tool="csv-missing">
        {(ctx) => <Report ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-missing" copy={copy} />
    </main>
  );
}
