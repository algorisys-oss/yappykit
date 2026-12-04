import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-to-typescript';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson } from '@core/json/parse';
import { jsonToTypeScript } from '@core/json/typescript';
import copy from '../../catalogue/json-to-typescript/copy';

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg';

/** JSON to TypeScript (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-to-typescript', copy);
  const [rootName, setRootName] = createSignal('Root');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-to-typescript" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-to-typescript"
        inputLabel="A sample of your JSON"
        outputLabel="TypeScript"
        placeholder={'{"id": 7, "name": "Ann", "address": {"city": "Pune"}, "orders": [{"total": 12.5}]}'}
        transform={(text) => jsonToTypeScript(parseJson(text), { rootName: rootName() })}
        note={() => 'Keys missing from some items are marked optional (?). Every number is number, as JSON.parse returns it.'}
        extension="ts"
        options={
          <div class="w-full sm:w-64">
            <label class="mb-1 block text-sm font-medium" for="json-ts-root">
              Name of the top type
            </label>
            <input
              id="json-ts-root"
              type="text"
              value={rootName()}
              onInput={(e) => setRootName(e.currentTarget.value)}
              spellcheck={false}
              class={inputClass}
            />
          </div>
        }
      />
      <ToolContent route="json-to-typescript" copy={copy} />
    </main>
  );
}
