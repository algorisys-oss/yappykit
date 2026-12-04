import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { MockJsonPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { MAX_RECORDS, MOCK_TYPES, mockRecords, parseSchema } from '@core/generate/mock-json';
import copy from '../../catalogue/mock-json/copy';

const EXAMPLE = ['id: id', 'name: fullName', 'email: email', 'age: int(18, 90)', 'plan: pick(free, pro, team)', 'joined: date(2024-01-01, 2024-12-31)'].join('\n');

/** Mock JSON Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('mock-json', copy);
  const [schema, setSchema] = createSignal(EXAMPLE);
  const [count, setCount] = createSignal('10');

  function generate(): GeneratedOutput[] {
    const fields = parseSchema(schema());
    if (fields.length === 0) return [];
    const n = clampInt(count(), 1, MAX_RECORDS, 10);
    const text = JSON.stringify(mockRecords(fields, n), null, 2);
    return [{ label: n === 1 ? '1 record' : `${n.toLocaleString('en')} records`, text, filename: 'mock.json', mime: 'application/json', rows: 14 }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="mock-json" preview={MockJsonPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool
        id="mock"
        generate={generate}
        empty="Write at least one field in the schema, such as name: fullName."
        footnote="Made on this device. Every email address uses a reserved example domain."
      >
        <Field id="mock-schema" label="Schema" hint='One "name: type" per line. Lines starting with # are ignored.'>
          <textarea
            id="mock-schema"
            rows={8}
            value={schema()}
            onInput={(e) => setSchema(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="mock-schema-hint"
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
        <Field id="mock-count" label="How many records" hint={`From 1 to ${MAX_RECORDS.toLocaleString('en')}.`}>
          <input
            id="mock-count"
            type="number"
            min="1"
            max={MAX_RECORDS}
            inputMode="numeric"
            value={count()}
            onInput={(e) => setCount(e.currentTarget.value)}
            aria-describedby="mock-count-hint"
            class={inputClass}
          />
        </Field>
      </GenerateTool>
      <ToolContent route="mock-json" copy={copy} />
    </main>
  );
}
