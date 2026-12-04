import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatJson } from '@core/json/print';
import copy from '../../catalogue/json-formatter/copy';

type Indent = '2' | '4' | 'tab';
const INDENT: Record<Indent, string> = { '2': '  ', '4': '    ', tab: '\t' };

/** JSON Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-formatter', copy);
  const [indent, setIndent] = createSignal<Indent>('2');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-formatter"
        inputLabel="Your JSON"
        outputLabel="Formatted JSON"
        placeholder={'{"id":12345678901234567890,"tags":["a","b"]}'}
        transform={(text) => formatJson(text, { indent: INDENT[indent()] })}
        note={(_, out) => {
          const lines = out.split('\n').length;
          return `Valid JSON, ${lines.toLocaleString('en')} ${lines === 1 ? 'line' : 'lines'}. Numbers and key order are exactly as you wrote them.`;
        }}
        extension="json"
        options={
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-sm font-medium">Indent</span>
            <SegmentedControl
              aria-label="Indent"
              options={[
                { value: '2', label: '2 spaces' },
                { value: '4', label: '4 spaces' },
                { value: 'tab', label: 'Tab' },
              ]}
              value={indent()}
              onChange={setIndent}
            />
          </div>
        }
      />
      <ToolContent route="json-formatter" copy={copy} />
    </main>
  );
}
