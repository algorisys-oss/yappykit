import { createSignal, For } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { SqlInsertGeneratorPreview } from '../devtool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DIALECTS, readRows, SQLSERVER_MAX_ROWS, toInserts, type Dialect, type Format } from '@core/sql/insert';
import copy from '../../catalogue/sql-insert-generator/copy';

const FORMATS: { value: Format; label: string }[] = [
  { value: 'auto', label: 'Detect' },
  { value: 'csv', label: 'CSV' },
  { value: 'tsv', label: 'TSV' },
  { value: 'json', label: 'JSON' },
];

const BATCHES = [
  { value: 1, label: 'One INSERT per row' },
  { value: 100, label: '100 rows per INSERT' },
  { value: 500, label: '500 rows per INSERT' },
  { value: SQLSERVER_MAX_ROWS, label: '1,000 rows per INSERT' },
];

const SAMPLE = `id,name,email,joined,active
1,Ann O'Neil,ann@example.com,2024-03-15,true
2,Bo Chen,bo@example.com,2024-04-02,false
3,Cy Diaz,,2024-05-20,true`;

const selectClass = 'box-border min-h-11 w-full rounded border border-border bg-bg px-2 text-sm text-fg';
const count = (n: number) => n.toLocaleString('en');

/** SQL INSERT Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sql-insert-generator', copy);
  const [text, setText] = createSignal(SAMPLE);
  const [format, setFormat] = createSignal<Format>('auto');
  const [dialect, setDialect] = createSignal<Dialect>('postgresql');
  const [table, setTable] = createSignal('people');
  const [batch, setBatch] = createSignal(100);
  const [emptyAsNull, setEmptyAsNull] = createSignal(true);
  const [detectNumbers, setDetectNumbers] = createSignal(true);
  const [fileError, setFileError] = createSignal('');

  async function pick(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0];
    if (!f) return;
    setFileError('');
    try {
      setText(await f.text());
      if (/\.json$/i.test(f.name)) setFormat('json');
      else if (/\.tsv$/i.test(f.name)) setFormat('tsv');
      else setFormat('auto');
    } catch {
      setFileError('This file could not be read as text.');
    }
  }

  function generate(): GeneratedOutput[] {
    const input = text();
    const fmt = format();
    const options = { table: table(), dialect: dialect(), batchSize: batch(), emptyAsNull: emptyAsNull(), detectNumbers: detectNumbers() };
    if (input.trim() === '') return [];
    const t = readRows(input, fmt);
    const { sql, notes } = toInserts(t, options);
    const per = Math.min(options.batchSize, dialect() === 'sqlserver' ? SQLSERVER_MAX_ROWS : Infinity);
    const statements = Math.ceil(t.rows.length / per);
    const summary = `${count(t.rows.length)} ${t.rows.length === 1 ? 'row' : 'rows'} and ${t.columns.length} ${t.columns.length === 1 ? 'column' : 'columns'}, in ${count(statements)} ${statements === 1 ? 'statement' : 'statements'}.`;
    const typed = t.typed ? ['JSON values keep their types: numbers and true or false stay unquoted, and null becomes NULL.'] : [];
    return [
      {
        label: `INSERT statements for ${DIALECTS.find((d) => d.id === dialect())!.label}`,
        text: sql,
        filename: 'inserts.sql',
        mime: 'application/sql;charset=utf-8',
        rows: 12,
        notes: [summary, ...typed, ...t.warnings, ...notes],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sql-insert-generator" preview={SqlInsertGeneratorPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool
        id="sql-insert"
        generate={generate}
        regenerate={false}
        empty="Paste rows with a header line, or pick a CSV, TSV or JSON file."
        footnote="Written on this device. Your rows are not uploaded."
      >
        <div>
          <label class="mb-1 block text-sm font-medium" for="sql-insert-rows">
            Rows
          </label>
          <textarea
            id="sql-insert-rows"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="sql-insert-rows-hint"
            class="h-40 box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="sql-insert-rows-hint" class="mt-1 text-xs text-muted">
            CSV or TSV with a header line, or a JSON array of objects. Copied cells from a spreadsheet paste as TSV.
          </p>
          <input
            id="sql-insert-file"
            type="file"
            accept=".csv,.tsv,.json,.txt,text/csv,text/tab-separated-values,application/json,text/plain"
            aria-label="Or pick a CSV, TSV or JSON file"
            onChange={(e) => void pick(e)}
            class="box-border mt-2 block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          {fileError() && (
            <p class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {fileError()}
            </p>
          )}
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="text-sm font-medium" id="sql-insert-format-label">
            Input is
          </span>
          <SegmentedControl aria-label="Input format" options={FORMATS} value={format()} onChange={setFormat} />
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="text-sm font-medium">Database</span>
          <SegmentedControl
            aria-label="Database"
            options={DIALECTS.map((d) => ({ value: d.id, label: d.label }))}
            value={dialect()}
            onChange={setDialect}
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field id="sql-insert-table" label="Table name" hint="schema.table works too; each part is quoted.">
            <input
              id="sql-insert-table"
              value={table()}
              onInput={(e) => setTable(e.currentTarget.value)}
              spellcheck={false}
              autocomplete="off"
              aria-describedby="sql-insert-table-hint"
              class={`${inputClass} font-mono`}
            />
          </Field>
          <Field id="sql-insert-batch" label="Statement size">
            <select
              id="sql-insert-batch"
              class={selectClass}
              value={batch()}
              onChange={(e) => setBatch(Number(e.currentTarget.value))}
            >
              <For each={BATCHES}>{(b) => <option value={b.value}>{b.label}</option>}</For>
            </select>
          </Field>
        </div>

        <fieldset class="m-0 border-0 p-0">
          <legend class="mb-1 text-sm font-medium">CSV and TSV cells</legend>
          <div class="flex flex-wrap gap-x-6">
            <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={emptyAsNull()} onChange={(e) => setEmptyAsNull(e.currentTarget.checked)} />
              Empty cells become NULL
            </label>
            <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={detectNumbers()} onChange={(e) => setDetectNumbers(e.currentTarget.checked)} />
              Plain numbers stay unquoted
            </label>
          </div>
          <p class="mt-1 text-xs text-muted">
            A CSV cell is only text, so these decide what it means. A number with a leading zero, such as a ZIP code
            02139, is always kept as quoted text.
          </p>
        </fieldset>
      </GenerateTool>
      <ToolContent route="sql-insert-generator" copy={copy} />
    </main>
  );
}
