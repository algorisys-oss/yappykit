import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/mock-data-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { MAX_RECORDS, MOCK_TYPES, mockRecords, parseSchema } from '@core/generate/mock-json';
import { MOCK_PRESETS, formatRecords, type MockFormat } from '@core/generate/mock-data';
import { DIALECTS, type Dialect } from '@core/sql/insert';
import copy from '../../catalogue/mock-data-generator/copy';

type Preset = (typeof MOCK_PRESETS)[number]['id'] | 'custom';

const KINDS: ReadonlyArray<{ value: Preset; label: string }> = [
  ...MOCK_PRESETS.map((p) => ({ value: p.id, label: p.label })),
  { value: 'custom', label: 'My own fields' },
];

const FORMATS: ReadonlyArray<{ value: MockFormat; label: string }> = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
  { value: 'sql', label: 'SQL' },
];

const DIALECT_OPTIONS = DIALECTS.map((d) => ({ value: d.id, label: d.label }));

const FILE: Record<MockFormat, { ext: string; mime: string }> = {
  json: { ext: 'json', mime: 'application/json' },
  csv: { ext: 'csv', mime: 'text/csv' },
  sql: { ext: 'sql', mime: 'application/sql' },
};

const schemaOf = (id: Preset) => MOCK_PRESETS.find((p) => p.id === id)?.schema ?? '';

/**
 * Mock Data Generator (English only; see src/catalogue). The kind of data is
 * the main control; its schema sits below it, and editing the schema makes it
 * your own. Up to MAX_RECORDS records, which take about 0.2 seconds in any
 * format, so the work stays on the main thread like Mock JSON.
 */
export default function Tool() {
  useSeo('mock-data-generator', copy);
  const [kind, setKind] = createSignal<Preset>('users');
  const [schema, setSchema] = createSignal(schemaOf('users'));
  const [format, setFormat] = createSignal<MockFormat>('json');
  const [dialect, setDialect] = createSignal<Dialect>('postgresql');
  const [table, setTable] = createSignal('');
  const [count, setCount] = createSignal('25');

  let more: HTMLDetailsElement | undefined;

  function chooseKind(k: Preset) {
    setKind(k);
    if (k === 'custom') {
      if (more) more.open = true;
      return;
    }
    setSchema(schemaOf(k));
    setTable('');
  }

  function generate(): GeneratedOutput[] {
    // Every option is read before anything can throw, so each one is tracked.
    const fields = parseSchema(schema());
    const f = format();
    const d = dialect();
    const name = table().trim() || (kind() === 'custom' ? 'mock_data' : kind());
    const n = clampInt(count(), 1, MAX_RECORDS, 25);
    if (fields.length === 0) return [];
    const text = formatRecords(fields, mockRecords(fields, n), { format: f, table: name, dialect: d });
    const notes: string[] = [];
    if (f === 'sql') notes.push(`A CREATE TABLE for ${name}, then INSERTs in batches of up to 500 rows.`);
    return [
      {
        label: n === 1 ? '1 record' : `${n.toLocaleString('en')} records`,
        text,
        filename: `${name}.${FILE[f].ext}`,
        mime: FILE[f].mime,
        rows: 14,
        notes,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="mock-data-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="mock-data-generator">
        <GenerateTool
          id="mock-data"
          generate={generate}
          regenerateLabel="New data"
          empty="Write at least one field in the schema, such as name: fullName."
          footnote="Made on this device. Every email address uses a reserved example domain."
        >
          <CalcModes label="What data do you need?" value={kind()} onChange={chooseKind} options={KINDS} />
          <CalcModes label="Format" value={format()} onChange={setFormat} options={FORMATS} />
          <Show when={format() === 'sql'}>
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcSelect id="mock-data-dialect" label="Database" value={dialect()} onChange={setDialect} options={DIALECT_OPTIONS} />
              <Field id="mock-data-table" label="Table name" hint="Left blank, the table is named after the data.">
                <input
                  id="mock-data-table"
                  type="text"
                  value={table()}
                  placeholder={kind() === 'custom' ? 'mock_data' : kind()}
                  onInput={(e) => setTable(e.currentTarget.value)}
                  spellcheck={false}
                  aria-describedby="mock-data-table-hint"
                  class={inputClass}
                />
              </Field>
            </div>
          </Show>
          <Field id="mock-data-count" label="How many records" hint={`From 1 to ${MAX_RECORDS.toLocaleString('en')}.`}>
            <input
              id="mock-data-count"
              type="number"
              min="1"
              max={MAX_RECORDS}
              inputMode="numeric"
              value={count()}
              onInput={(e) => setCount(e.currentTarget.value)}
              aria-describedby="mock-data-count-hint"
              class={`${inputClass} sm:max-w-40`}
            />
          </Field>
          <details ref={more} class="text-sm">
            <summary class="min-h-11 cursor-pointer py-2 font-medium text-fg">Fields</summary>
            <div class="mt-3 space-y-3">
              <Field id="mock-data-schema" label="Schema" hint='One "name: type" per line. Lines starting with # are ignored. Editing it makes the fields your own.'>
                <textarea
                  id="mock-data-schema"
                  rows={9}
                  value={schema()}
                  onInput={(e) => {
                    setSchema(e.currentTarget.value);
                    setKind('custom');
                  }}
                  spellcheck={false}
                  aria-describedby="mock-data-schema-hint"
                  class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
                />
              </Field>
              <p class="font-medium text-fg">Types you can use</p>
              <ul class="space-y-1">
                <For each={MOCK_TYPES}>
                  {(t) => (
                    <li>
                      <code class="font-mono text-accent">{t.example}</code>
                      {t.note ? <span class="text-muted">: {t.note}</span> : null}
                    </li>
                  )}
                </For>
              </ul>
            </div>
          </details>
        </GenerateTool>
      </Gate>
      <ToolContent route="mock-data-generator" copy={copy} />
    </main>
  );
}
