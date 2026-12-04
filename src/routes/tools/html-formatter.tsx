import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { HtmlFormatterPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatHtml } from '@core/format/html';
import copy from '../../catalogue/html-formatter/copy';

const INDENTS = { '2': '  ', '4': '    ', tab: '\t' } as const;
type Indent = keyof typeof INDENTS;

/** HTML Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('html-formatter', copy);
  const [indent, setIndent] = createSignal<Indent>('2');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="html-formatter" preview={HtmlFormatterPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="html-formatter"
        inputLabel="Your HTML"
        outputLabel="Formatted HTML"
        placeholder="<ul><li>Paste minified HTML here</li></ul>"
        transform={(html) => formatHtml(html, { indent: INDENTS[indent()] })}
        extension="html"
        options={
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-sm font-medium">Indent with</span>
            <SegmentedControl
              aria-label="Indent with"
              options={[
                { value: '2', label: '2 spaces' },
                { value: '4', label: '4 spaces' },
                { value: 'tab', label: 'Tabs' },
              ]}
              value={indent()}
              onChange={setIndent}
            />
          </div>
        }
      />
      <ToolContent route="html-formatter" copy={copy} />
    </main>
  );
}
