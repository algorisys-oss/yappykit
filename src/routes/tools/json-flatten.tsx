import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-flatten';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson } from '@core/json/parse';
import { printJson } from '@core/json/print';
import { flattenJson, type FlattenOptions } from '@core/json/flatten';
import copy from '../../catalogue/json-flatten/copy';

type Separator = '.' | '/' | '_';
type Arrays = NonNullable<FlattenOptions['arrays']>;

/** JSON Flatten (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-flatten', copy);
  const [separator, setSeparator] = createSignal<Separator>('.');
  const [arrays, setArrays] = createSignal<Arrays>('dot');
  // Of the last good run, for the note under the output.
  let keys = 0;
  let clashes: string[] = [];

  function transform(text: string): string {
    const r = flattenJson(parseJson(text), { separator: separator(), arrays: arrays() });
    keys = r.value.entries.length;
    clashes = r.clashes;
    return printJson(r.value, '  ');
  }

  function note(): string {
    const head = `${keys.toLocaleString('en')} ${keys === 1 ? 'key' : 'keys'}.`;
    if (clashes.length === 0) return head;
    const list = clashes.slice(0, 3).join(', ') + (clashes.length > 3 ? ' and more' : '');
    return `${head} Two values ended up with the same key (${list}): both are kept, but most JSON readers keep only the last. Pick another separator to tell them apart.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-flatten" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-flatten"
        inputLabel="Nested JSON"
        outputLabel="Flat JSON"
        placeholder={'{"user":{"name":"Ada","address":{"city":"London"}},"tags":["a","b"]}'}
        transform={transform}
        note={note}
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
              <span class="text-sm font-medium">List items</span>
              <SegmentedControl
                aria-label="List items"
                options={[
                  { value: 'dot', label: `tags${separator()}0` },
                  { value: 'brackets', label: 'tags[0]' },
                ]}
                value={arrays()}
                onChange={setArrays}
              />
            </div>
          </>
        }
      />
      <ToolContent route="json-flatten" copy={copy} />
    </main>
  );
}
