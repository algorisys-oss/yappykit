import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { YamlFormatterPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatYaml, type YamlFormatOptions } from '@core/format/yaml';
import copy from '../../catalogue/yaml-formatter/copy';

type Indent = NonNullable<YamlFormatOptions['indent']>;
type Flow = NonNullable<YamlFormatOptions['flow']>;

/** YAML Formatter and Validator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('yaml-formatter', copy);
  const [indent, setIndent] = createSignal<Indent>(2);
  const [flow, setFlow] = createSignal<Flow>('keep');
  // The document count of the last good format, for the note under the output.
  let documents = 0;

  function transform(text: string): string {
    const r = formatYaml(text, { indent: indent(), flow: flow() });
    documents = r.documents;
    return r.text;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="yaml-formatter" preview={YamlFormatterPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="yaml-formatter"
        inputLabel="Your YAML"
        outputLabel="Formatted YAML"
        placeholder={'server:\n    port: 8080'}
        transform={transform}
        note={() => `Valid YAML, ${documents} ${documents === 1 ? 'document' : 'documents'}.`}
        extension="yaml"
        options={
          <>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Indent</span>
              <SegmentedControl
                aria-label="Indent"
                options={[
                  { value: '2', label: '2 spaces' },
                  { value: '4', label: '4 spaces' },
                ]}
                value={String(indent())}
                onChange={(v) => setIndent(v === '4' ? 4 : 2)}
              />
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Lists and maps</span>
              <SegmentedControl
                aria-label="Lists and maps"
                options={[
                  { value: 'keep', label: 'As written' },
                  { value: 'block', label: 'One item per line' },
                ]}
                value={flow()}
                onChange={setFlow}
              />
            </div>
          </>
        }
      />
      <ToolContent route="yaml-formatter" copy={copy} />
    </main>
  );
}
