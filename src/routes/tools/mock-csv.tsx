import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { Preview } from '../previews/mock-csv';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { MAX_RECORDS, MOCK_TYPES, parseSchema } from '@core/generate/mock-json';
import { mockCsv } from '@core/csv/mock';
import { DELIMITERS, type Delimiter } from '@core/csv/csv';
import copy from '../../catalogue/mock-csv/copy';

const EXAMPLE = ['id: id', 'name: fullName', 'email: email', 'age: int(18, 90)', 'plan: pick(free, pro, team)', 'joined: date(2024-01-01, 2024-12-31)'].join('\n');
const EXT: Record<Delimiter, string> = { ',': 'csv', ';': 'csv', '\t': 'tsv', '|': 'txt' };

/** Mock CSV Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('mock-csv', copy);
  const [schema, setSchema] = createSignal(EXAMPLE);
  const [count, setCount] = createSignal('100');
  const [delimiter, setDelimiter] = createSignal<Delimiter>(',');

  function generate(): GeneratedOutput[] {
    const fields = parseSchema(schema());
    const d = delimiter();
    if (fields.length === 0) return [];
    const n = clampInt(count(), 1, MAX_RECORDS, 100);
    const text = mockCsv(fields, n, { delimiter: d });
    const mime = d === '\t' ? 'text/tab-separated-values;charset=utf-8' : 'text/csv;charset=utf-8';
    return [{ label: n === 1 ? '1 row' : `${n.toLocaleString('en')} rows`, text, filename: `mock.${EXT[d]}`, mime, rows: 14 }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="mock-csv" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="mock-csv">
        <GenerateTool
          id="mock-csv"
          generate={generate}
          empty="Write at least one field in the schema, such as name: fullName."
          footnote="Made on this device. Every email address uses a reserved example domain."
        >
          <Field id="mock-csv-schema" label="Schema" hint='One "name: type" per line. Each line becomes a column. Lines starting with # are ignored.'>
            <textarea
              id="mock-csv-schema"
              rows={8}
              value={schema()}
              onInput={(e) => setSchema(e.currentTarget.value)}
              spellcheck={false}
              aria-describedby="mock-csv-schema-hint"
              class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
            />
          </Field>
          <details class="text-sm">
            <summary class="cursor-pointer font-medium">Types you can use</summary>
            <ul class="mt-2 space-y-1">
              <For each={MOCK_TYPES}>
                {(t) => (
                  <li>
                    <code class="font-mono text-accent">{t.example}</code>
                    {t.note ? <span class="text-muted">: {t.note}</span> : null}
                  </li>
                )}
              </For>
            </ul>
          </details>
          <div class="grid gap-4 sm:grid-cols-2">
            <Field id="mock-csv-count" label="How many rows" hint={`From 1 to ${MAX_RECORDS.toLocaleString('en')}, plus the header.`}>
              <input
                id="mock-csv-count"
                type="number"
                min="1"
                max={MAX_RECORDS}
                inputMode="numeric"
                value={count()}
                onInput={(e) => setCount(e.currentTarget.value)}
                aria-describedby="mock-csv-count-hint"
                class={inputClass}
              />
            </Field>
            <Field id="mock-csv-delimiter" label="Columns separated by">
              <select id="mock-csv-delimiter" class={inputClass} value={delimiter()} onChange={(e) => setDelimiter(e.currentTarget.value as Delimiter)}>
                <For each={DELIMITERS}>{(d) => <option value={d.value}>{d.label}</option>}</For>
              </select>
            </Field>
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="mock-csv" copy={copy} />
    </main>
  );
}
