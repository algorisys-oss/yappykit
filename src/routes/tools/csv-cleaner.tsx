import { createEffect, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { type TableCtx } from '../../components/TableTool';
import { Panel, Stats, TablePreview, quietButton, selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-cleaner';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { HeaderStyle, TidyResult } from '@core/tabular/tidy';
import type { View } from '@core/tabular/session';
import copy from '../../catalogue/csv-cleaner/copy';

const HEADER_STYLES: readonly { value: HeaderStyle; label: string }[] = [
  { value: 'keep', label: 'Keep, only tidy the spaces' },
  { value: 'snake', label: 'snake_case (order_id)' },
  { value: 'camel', label: 'camelCase (orderId)' },
  { value: 'title', label: 'Title Case (Order Id)' },
  { value: 'lower', label: 'lower case (order id)' },
];

interface Tidied {
  changedCells: number;
  removedRows: number;
  removedColumns: string[];
  renamed: TidyResult['renamed'];
  view: View;
}

function Cleaner(props: { ctx: TableCtx }) {
  const [trim, setTrim] = createSignal(true);
  const [collapse, setCollapse] = createSignal(true);
  const [emptyRows, setEmptyRows] = createSignal(true);
  const [emptyCols, setEmptyCols] = createSignal(true);
  const [headers, setHeaders] = createSignal<HeaderStyle>('keep');
  const [out, setOut] = createSignal<Tidied | null>(null);

  createEffect(() => {
    props.ctx.opened();
    const opts = { trim: trim(), collapseSpaces: collapse(), dropEmptyRows: emptyRows(), dropEmptyColumns: emptyCols(), headers: headers() };
    void props.ctx.run({ op: 'tidy', opts }).then((r) => {
      if (r?.value.op === 'tidy' && r.view) {
        const { op: _op, ...rest } = r.value;
        setOut({ ...rest, view: r.view });
      }
    });
  });

  const box = (label: string, get: () => boolean, set: (v: boolean) => void) => (
    <label class="inline-flex items-center gap-2">
      <input type="checkbox" checked={get()} onChange={(e) => set(e.currentTarget.checked)} />
      {label}
    </label>
  );

  return (
    <div class="space-y-6">
      <Panel>
        <fieldset class="m-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-medium">Cells</legend>
          <div class="flex flex-col gap-2 text-sm">
            {box('Trim spaces at the start and end of each cell', trim, setTrim)}
            {box('Turn runs of spaces inside a cell into one space', collapse, setCollapse)}
          </div>
        </fieldset>
        <fieldset class="m-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-medium">Rows and columns</legend>
          <div class="flex flex-col gap-2 text-sm">
            {box('Drop rows where every cell is blank', emptyRows, setEmptyRows)}
            {box('Drop columns where every cell is blank', emptyCols, setEmptyCols)}
          </div>
        </fieldset>
        <div>
          <label class="mb-1 block text-sm font-medium" for="cleaner-headers">
            Header names
          </label>
          <select id="cleaner-headers" class={selectClass} value={headers()} onChange={(e) => setHeaders(e.currentTarget.value as HeaderStyle)}>
            <For each={HEADER_STYLES}>{(s) => <option value={s.value}>{s.label}</option>}</For>
          </select>
          <p class="mb-0 mt-1 text-xs text-muted">Blank headers get a name, and repeated names get a number, so every column can be told apart.</p>
        </div>
      </Panel>

      <Show when={out()}>
        {(o) => (
          <div class="space-y-4">
            <Stats
              items={[
                ['Cells changed', o().changedCells],
                ['Empty rows dropped', o().removedRows],
                ['Empty columns dropped', o().removedColumns.length],
                ['Headers renamed', o().renamed.length],
              ]}
            />
            <Show when={o().removedColumns.length}>
              <p class="m-0 text-sm text-muted">
                Dropped columns: <span class="text-fg">{o().removedColumns.join(', ')}</span>
              </p>
            </Show>
            <Show when={o().renamed.length}>
              <details class="text-sm">
                <summary class="cursor-pointer font-medium">Renamed headers</summary>
                <ul class="mb-0 mt-2 list-none space-y-1 p-0">
                  <For each={o().renamed}>
                    {(r) => (
                      <li class="break-all">
                        <code>{r.from === '' ? '(blank)' : r.from}</code> <span class="text-muted">becomes</span> <code>{r.to}</code>
                      </li>
                    )}
                  </For>
                </ul>
              </details>
            </Show>
            <TablePreview view={o().view} label="The cleaned table" />
            <button type="button" class={quietButton} onClick={() => void props.ctx.downloadResult('clean')}>
              Download clean CSV
            </button>
          </div>
        )}
      </Show>
    </div>
  );
}

/** CSV Cleaner (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-cleaner', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-cleaner" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-cleaner" tool="csv-cleaner">
        {(ctx) => <Cleaner ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-cleaner" copy={copy} />
    </main>
  );
}
