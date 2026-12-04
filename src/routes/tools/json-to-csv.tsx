import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-to-csv';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { jsonToCsv } from '@core/json/to-csv';
import type { Delimiter } from '@core/tabular/convert';
import copy from '../../catalogue/json-to-csv/copy';

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

/** JSON to CSV (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-to-csv', copy);
  const [delimiter, setDelimiter] = createSignal<'comma' | 'semicolon' | 'tab'>('comma');
  const [bom, setBom] = createSignal(false);
  // The shape and warnings of the last good conversion, for the note under the output.
  let summary = '';

  function transform(text: string): string {
    const d: Delimiter = delimiter() === 'semicolon' ? ';' : delimiter() === 'tab' ? '\t' : ',';
    const r = jsonToCsv(text, { delimiter: d, bom: bom() });
    summary = [`${plural(r.rows, 'row', 'rows')} and ${plural(r.columns.length, 'column', 'columns')}.`, ...r.warnings].join(' ');
    return r.csv;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-to-csv" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-to-csv"
        inputLabel="Your JSON"
        outputLabel="CSV"
        placeholder={'[{"id": 1, "name": "Ann", "address": {"city": "Pune"}}, {"id": 2, "name": "Bo"}]'}
        transform={transform}
        note={() => summary}
        extension={delimiter() === 'tab' ? 'tsv' : 'csv'}
        options={
          <>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Separator</span>
              <SegmentedControl
                aria-label="Separator"
                options={[
                  { value: 'comma', label: 'Comma' },
                  { value: 'semicolon', label: 'Semicolon' },
                  { value: 'tab', label: 'Tab' },
                ]}
                value={delimiter()}
                onChange={setDelimiter}
              />
            </div>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={bom()} onChange={setBom} />
              For Excel on Windows (adds a byte order mark)
            </label>
          </>
        }
      />
      <ToolContent route="json-to-csv" copy={copy} />
    </main>
  );
}
