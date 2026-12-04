import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/css-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatCss } from '@core/format/css-beautify';
import copy from '../../catalogue/css-formatter/copy';

type Indent = '2' | '4' | 'tab';
const INDENT: Record<Indent, string> = { '2': '  ', '4': '    ', tab: '\t' };

/** CSS Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-formatter', copy);
  const [indent, setIndent] = createSignal<Indent>('2');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="css-formatter"
        inputLabel="Your CSS"
        outputLabel="Formatted CSS"
        placeholder=".card{margin:0 auto;padding:1rem}.card:hover{color:red}"
        transform={(text) => formatCss(text, { indent: INDENT[indent()] })}
        note={(_, out) => {
          const rules = (out.match(/\{\n/g) ?? []).length;
          return `${rules.toLocaleString('en')} ${rules === 1 ? 'block' : 'blocks'}. Only whitespace changed: every value, selector and comment is as you wrote it.`;
        }}
        extension="css"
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
      <p class="mt-4 text-sm text-muted">
        Going the other way? The <a class="text-accent underline" href="/css-minifier">CSS Minifier</a> strips the same file back down for production.
      </p>
      <ToolContent route="css-formatter" copy={copy} />
    </main>
  );
}
