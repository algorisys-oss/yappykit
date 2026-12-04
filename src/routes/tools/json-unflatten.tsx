import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-unflatten';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson } from '@core/json/parse';
import { printJson } from '@core/json/print';
import { unflattenJson } from '@core/json/flatten';
import copy from '../../catalogue/json-unflatten/copy';

type Separator = '.' | '/' | '_';

/** JSON Unflatten (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-unflatten', copy);
  const [separator, setSeparator] = createSignal<Separator>('.');
  const [arrays, setArrays] = createSignal<'lists' | 'objects'>('lists');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-unflatten" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-unflatten"
        inputLabel="Flat JSON"
        outputLabel="Nested JSON"
        placeholder={'{"user.name":"Ada","user.address.city":"London","tags.0":"a","tags.1":"b"}'}
        transform={(text) =>
          printJson(unflattenJson(parseJson(text), { separator: separator(), arrays: arrays() === 'lists' }), '  ')
        }
        extension="json"
        options={
          <>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Separator</span>
              <SegmentedControl
                aria-label="Separator"
                options={[
                  { value: '.', label: 'a.b' },
                  { value: '/', label: 'a/b' },
                  { value: '_', label: 'a_b' },
                ]}
                value={separator()}
                onChange={setSeparator}
              />
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Keys 0, 1, 2</span>
              <SegmentedControl
                aria-label="Keys 0, 1, 2"
                options={[
                  { value: 'lists', label: 'Become a list' },
                  { value: 'objects', label: 'Stay object keys' },
                ]}
                value={arrays()}
                onChange={setArrays}
              />
            </div>
          </>
        }
      />
      <ToolContent route="json-unflatten" copy={copy} />
    </main>
  );
}
