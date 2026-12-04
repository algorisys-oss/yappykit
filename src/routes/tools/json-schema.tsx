import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-schema';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson } from '@core/json/parse';
import { generateSchema } from '@core/json/schema';
import copy from '../../catalogue/json-schema/copy';

/** JSON Schema Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-schema', copy);
  const [formats, setFormats] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-schema" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-schema"
        inputLabel="A sample of your JSON"
        outputLabel="JSON Schema (draft 2020-12)"
        placeholder={'[{"id": 1, "email": "ann@example.com", "tags": ["a"]}, {"id": 2, "email": "bo@example.com"}]'}
        transform={(text) => JSON.stringify(generateSchema(parseJson(text), { formats: formats() }), null, 2)}
        note={() => 'Inferred from this sample only. Check required keys and types against data you have not pasted.'}
        extension="json"
        options={
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={formats()} onChange={setFormats} />
            Detect formats (date-time, date, email, uri, uuid)
          </label>
        }
      />
      <ToolContent route="json-schema" copy={copy} />
    </main>
  );
}
